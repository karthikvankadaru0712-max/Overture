import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.config import settings
from app.database.supabase import get_admin_client
from app.resume.docx import generate_resume_docx
from app.resume.pdf import generate_resume_pdf
from app.schemas.resume import (
    ATSScoreOut, GenerateResumeIn, ImproveTextIn, ImproveTextOut, ResumeOut, ResumeUpdateIn,
)
from app.services import ats_engine, job_repository, profile_service, resume_generator
from app.services.ai_service import AIServiceError, improve_text as ai_improve_text
from app.utils.demo_data import demo_certifications, demo_profile, demo_resumes
from app.utils.security import get_current_user

router = APIRouter()


@router.get("", response_model=list[ResumeOut])
def list_resumes(user=Depends(get_current_user)):
    if settings.demo_mode:
        results = []
        for record in demo_resumes.values():
            if record["row"]["user_id"] != user.id:
                continue
            _, analysis = job_repository.load_job(record["row"]["job_id"], user)
            score = ats_engine.compute_ats_score(record["content"], analysis)
            results.append(_build_resume_out(record["row"], record["content"], score))
        return sorted(results, key=lambda r: r.created_at, reverse=True)

    result = (
        get_admin_client().table("resumes").select("*").eq("user_id", user.id).order("created_at", desc=True).execute()
    )
    out = []
    for row in result.data or []:
        _, analysis = job_repository.load_job(row["job_id"], user)
        score = ats_engine.compute_ats_score(row["content"], analysis)
        out.append(_build_resume_out(row, row["content"], score))
    return out


def _get_profile(user) -> dict:
    if settings.demo_mode:
        return demo_profile()
    result = get_admin_client().table("profiles").select("*").eq("user_id", user.id).maybe_single().execute()
    if not result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Complete your profile before generating a resume.")
    return result.data


def _build_resume_out(row: dict, content: dict, score: dict) -> ResumeOut:
    return ResumeOut(
        id=row["id"],
        user_id=row["user_id"],
        job_id=row["job_id"],
        title=row["title"],
        content=content,
        ats_score=ATSScoreOut(**score),
        version=row.get("version", 1),
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


@router.post("/generate", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def generate_resume(payload: GenerateResumeIn, user=Depends(get_current_user)):
    _, analysis = job_repository.load_job(payload.job_id, user)
    bundle = job_repository.get_student_bundle(user)
    profile = _get_profile(user)
    certifications = profile_service.list_items("certifications", user.id, demo_certifications)

    content = resume_generator.build_resume_content(
        profile=profile,
        education=bundle["education"],
        skills=bundle["skills"],
        projects=bundle["projects"],
        experience=bundle["experience"],
        certifications=certifications,
        analysis=analysis,
    )
    score = ats_engine.compute_ats_score(content, analysis)
    title = payload.title or f"{analysis.job_title or 'Role'} — {analysis.company or 'Resume'}"
    now = datetime.now(timezone.utc).isoformat()

    if settings.demo_mode:
        resume_id = str(uuid.uuid4())
        row = {
            "id": resume_id,
            "user_id": user.id,
            "job_id": payload.job_id,
            "title": title,
            "version": 1,
            "created_at": now,
            "updated_at": now,
        }
        demo_resumes[resume_id] = {"row": row, "content": content}
        return _build_resume_out(row, content, score)

    insert = (
        get_admin_client()
        .table("resumes")
        .insert(
            {
                "user_id": user.id,
                "job_id": payload.job_id,
                "title": title,
                "content": content,
                "ats_score": score["score"],
                "version": 1,
            }
        )
        .execute()
    )
    if not insert.data:
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Couldn't save this resume. Please try again.")
    row = insert.data[0]
    return _build_resume_out(row, row["content"], score)


def _load_resume(resume_id: str, user) -> dict:
    if settings.demo_mode:
        record = demo_resumes.get(resume_id)
        if not record:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Resume not found.")
        return record

    result = (
        get_admin_client()
        .table("resumes")
        .select("*")
        .eq("id", resume_id)
        .eq("user_id", user.id)
        .maybe_single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Resume not found.")
    return {"row": result.data, "content": result.data["content"]}


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(resume_id: str, user=Depends(get_current_user)):
    record = _load_resume(resume_id, user)
    _, analysis = job_repository.load_job(record["row"]["job_id"], user)
    score = ats_engine.compute_ats_score(record["content"], analysis)
    return _build_resume_out(record["row"], record["content"], score)


@router.put("/{resume_id}", response_model=ResumeOut)
def update_resume(resume_id: str, payload: ResumeUpdateIn, user=Depends(get_current_user)):
    record = _load_resume(resume_id, user)
    content = payload.content.model_dump()
    _, analysis = job_repository.load_job(record["row"]["job_id"], user)
    score = ats_engine.compute_ats_score(content, analysis)
    now = datetime.now(timezone.utc).isoformat()

    if settings.demo_mode:
        record["content"] = content
        record["row"]["title"] = payload.title or record["row"]["title"]
        record["row"]["updated_at"] = now
        return _build_resume_out(record["row"], content, score)

    updates = {"content": content, "ats_score": score["score"], "updated_at": now}
    if payload.title:
        updates["title"] = payload.title

    result = (
        get_admin_client()
        .table("resumes")
        .update(updates)
        .eq("id", resume_id)
        .eq("user_id", user.id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Resume not found.")
    return _build_resume_out(result.data[0], content, score)


@router.post("/improve-section", response_model=ImproveTextOut)
async def improve_section(payload: ImproveTextIn, user=Depends(get_current_user)):
    try:
        improved = await ai_improve_text(payload.text, payload.action)
    except AIServiceError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc
    return ImproveTextOut(text=improved)


@router.post("/improve-bullet", response_model=ImproveTextOut)
async def improve_bullet(payload: ImproveTextIn, user=Depends(get_current_user)):
    # Same underlying logic as improve-section — kept as a separate endpoint
    # to match the spec's documented API surface (bullets vs. free-text
    # sections are conceptually distinct call sites in the editor).
    try:
        improved = await ai_improve_text(payload.text, payload.action)
    except AIServiceError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc
    return ImproveTextOut(text=improved)


@router.get("/{resume_id}/pdf")
def export_pdf(resume_id: str, user=Depends(get_current_user)):
    record = _load_resume(resume_id, user)
    pdf_bytes = generate_resume_pdf(record["content"])
    filename = f"{(record['content'].get('full_name') or 'resume').replace(' ', '_')}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{resume_id}/docx")
def export_docx(resume_id: str, user=Depends(get_current_user)):
    record = _load_resume(resume_id, user)
    docx_bytes = generate_resume_docx(record["content"])
    filename = f"{(record['content'].get('full_name') or 'resume').replace(' ', '_')}.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
