import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

from app.ai.schemas.job_analysis import JobAnalysisSchema
from app.config import settings
from app.database.supabase import get_admin_client
from app.schemas.job import (
    AnalyzeTextIn, AnalyzeUrlIn, JobOut, JobSummaryOut, LearningPlanStepOut, MatchBreakdownOut, SkillGapOut,
)
from app.services import job_analyzer, job_matcher, job_repository, profile_service, skill_gap as skill_gap_service
from app.services.job_analyzer import JobInputError
from app.services.ai_service import AIServiceError
from app.utils.demo_data import demo_jobs
from app.utils.security import get_current_user

router = APIRouter()


@router.get("", response_model=list[JobSummaryOut])
def list_my_jobs(user=Depends(get_current_user)):
    jobs_list = job_repository.list_jobs(user)
    out = []
    for job_row in jobs_list:
        _, analysis = job_repository.load_job(job_row["id"], user)
        out.append(
            JobSummaryOut(
                id=job_row["id"],
                job_title=analysis.job_title or "Untitled role",
                company=analysis.company or "",
                created_at=job_row["created_at"],
            )
        )
    return sorted(out, key=lambda j: j.created_at, reverse=True)


def _skill_names(bundle: dict) -> list[str]:
    return [s["skill_name"] for s in bundle["skills"]]


def _build_job_response(job_row: dict, analysis: JobAnalysisSchema, user) -> JobOut:
    bundle = job_repository.get_student_bundle(user)
    skill_names = _skill_names(bundle)
    match = job_matcher.compute_match(
        student_skills=skill_names,
        student_education=bundle["education"],
        student_projects=bundle["projects"],
        student_experience=bundle["experience"],
        analysis=analysis,
    )
    gaps = skill_gap_service.compute_skill_gaps(skill_names, analysis)

    return JobOut(
        id=job_row["id"],
        user_id=job_row["user_id"],
        url=job_row.get("url"),
        source=job_row["source"],
        job_title=analysis.job_title,
        company=analysis.company,
        location=analysis.location,
        employment_type=analysis.employment_type,
        description=job_row.get("description"),
        created_at=job_row["created_at"],
        analysis=analysis,
        match=MatchBreakdownOut(**match),
        skill_gaps=[SkillGapOut(**g) for g in gaps],
    )


async def _run_analysis(url: str | None, text: str | None, user) -> JobOut:
    try:
        raw_text, source = await job_analyzer.resolve_raw_text(url, text)
        analysis = await job_analyzer.analyze(raw_text)
    except JobInputError as exc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(exc)) from exc
    except AIServiceError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc

    now = datetime.now(timezone.utc).isoformat()

    if settings.demo_mode:
        job_id = str(uuid.uuid4())
        job_row = {
            "id": job_id,
            "user_id": user.id,
            "url": url,
            "source": source,
            "description": raw_text[:5000],
            "created_at": now,
        }
        demo_jobs[job_id] = {"job_row": job_row, "analysis": analysis.model_dump()}
        return _build_job_response(job_row, analysis, user)

    job_insert = (
        get_admin_client()
        .table("jobs")
        .insert(
            {
                "user_id": user.id,
                "url": url,
                "company": analysis.company,
                "job_title": analysis.job_title,
                "location": analysis.location,
                "employment_type": analysis.employment_type,
                "description": raw_text[:5000],
                "source": source,
            }
        )
        .execute()
    )
    if not job_insert.data:
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Couldn't save this job. Please try again.")
    job_row = job_insert.data[0]

    get_admin_client().table("job_analysis").insert(
        {
            "job_id": job_row["id"],
            "required_skills": analysis.required_skills,
            "preferred_skills": analysis.preferred_skills,
            "responsibilities": analysis.responsibilities,
            "education_requirements": analysis.education_requirements,
            "experience_requirements": analysis.experience_requirements,
            "keywords": analysis.keywords,
            "analysis_json": analysis.model_dump(),
        }
    ).execute()

    return _build_job_response(job_row, analysis, user)


@router.post("/analyze-url", response_model=JobOut, status_code=status.HTTP_201_CREATED)
async def analyze_url(payload: AnalyzeUrlIn, user=Depends(get_current_user)):
    return await _run_analysis(payload.url, None, user)


@router.post("/analyze-text", response_model=JobOut, status_code=status.HTTP_201_CREATED)
async def analyze_text(payload: AnalyzeTextIn, user=Depends(get_current_user)):
    return await _run_analysis(None, payload.text, user)


@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: str, user=Depends(get_current_user)):
    job_row, analysis = job_repository.load_job(job_id, user)
    return _build_job_response(job_row, analysis, user)


@router.get("/{job_id}/match", response_model=MatchBreakdownOut)
def get_job_match(job_id: str, user=Depends(get_current_user)):
    _, analysis = job_repository.load_job(job_id, user)
    bundle = job_repository.get_student_bundle(user)
    return MatchBreakdownOut(
        **job_matcher.compute_match(
            student_skills=_skill_names(bundle),
            student_education=bundle["education"],
            student_projects=bundle["projects"],
            student_experience=bundle["experience"],
            analysis=analysis,
        )
    )


@router.get("/{job_id}/skill-gap", response_model=list[SkillGapOut])
def get_skill_gap(job_id: str, user=Depends(get_current_user)):
    _, analysis = job_repository.load_job(job_id, user)
    bundle = job_repository.get_student_bundle(user)
    gaps = skill_gap_service.compute_skill_gaps(_skill_names(bundle), analysis)
    return [SkillGapOut(**g) for g in gaps]


@router.post("/{job_id}/learning-plan", response_model=list[LearningPlanStepOut])
def create_learning_plan(job_id: str, user=Depends(get_current_user)):
    _, analysis = job_repository.load_job(job_id, user)
    bundle = job_repository.get_student_bundle(user)
    gaps = skill_gap_service.compute_skill_gaps(_skill_names(bundle), analysis)
    plan = skill_gap_service.generate_learning_plan(gaps)
    return [LearningPlanStepOut(**step) for step in plan]
