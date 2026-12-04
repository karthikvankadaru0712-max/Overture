from fastapi import APIRouter, Depends, HTTPException, status

from app.ai.prompts.assistant import build_context_block
from app.config import settings
from app.database.supabase import get_admin_client
from app.schemas.assistant import ChatIn, ChatOut
from app.services import ats_engine, job_repository
from app.services.ai_service import AIServiceError, get_chat_reply
from app.utils.demo_data import demo_profile, demo_resumes
from app.utils.security import get_current_user

router = APIRouter()


def _get_profile(user) -> dict:
    if settings.demo_mode:
        return demo_profile()
    result = get_admin_client().table("profiles").select("*").eq("user_id", user.id).maybe_single().execute()
    return result.data or {}


def _get_resume_record(resume_id: str, user) -> dict | None:
    if settings.demo_mode:
        return demo_resumes.get(resume_id)
    result = (
        get_admin_client().table("resumes").select("*").eq("id", resume_id).eq("user_id", user.id).maybe_single().execute()
    )
    if not result.data:
        return None
    return {"row": result.data, "content": result.data["content"]}


@router.post("/chat", response_model=ChatOut)
async def chat(payload: ChatIn, user=Depends(get_current_user)):
    profile = _get_profile(user)
    bundle = job_repository.get_student_bundle(user)
    skill_names = [s["skill_name"] for s in bundle["skills"]]

    job_analysis_dict = None
    match = None
    skill_gaps = None
    ats_score = None

    if payload.job_id:
        from app.services import job_matcher, skill_gap as skill_gap_service

        _, analysis = job_repository.load_job(payload.job_id, user)
        job_analysis_dict = analysis.model_dump()
        match = job_matcher.compute_match(
            student_skills=skill_names,
            student_education=bundle["education"],
            student_projects=bundle["projects"],
            student_experience=bundle["experience"],
            analysis=analysis,
        )
        skill_gaps = skill_gap_service.compute_skill_gaps(skill_names, analysis)

        if payload.resume_id:
            record = _get_resume_record(payload.resume_id, user)
            if record:
                ats_score = ats_engine.compute_ats_score(record["content"], analysis)

    context_block = build_context_block(
        profile=profile,
        skills=skill_names,
        job_analysis=job_analysis_dict,
        match=match,
        skill_gaps=skill_gaps,
        ats_score=ats_score,
    )

    try:
        reply = await get_chat_reply(context_block, [h.model_dump() for h in payload.history], payload.message)
    except AIServiceError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc

    return ChatOut(reply=reply)
