from fastapi import HTTPException, status

from app.ai.schemas.job_analysis import JobAnalysisSchema
from app.config import settings
from app.database.supabase import get_admin_client
from app.services import profile_service
from app.utils.demo_data import demo_education, demo_experience, demo_jobs, demo_projects, demo_skills


def get_student_bundle(user) -> dict:
    """Pulls everything the matching, skill-gap, and resume-generation engines need about the student."""
    return {
        "skills": profile_service.list_items("skills", user.id, demo_skills),
        "education": profile_service.list_items("education", user.id, demo_education),
        "projects": profile_service.list_items("projects", user.id, demo_projects),
        "experience": profile_service.list_items("experience", user.id, demo_experience),
    }


def list_jobs(user) -> list[dict]:
    """Every job this student has analyzed — recommendations rank among these
    rather than pretending to discover new postings from nowhere (there's no
    live job-board integration in scope yet; see Section 20 note in README)."""
    if settings.demo_mode:
        return [r["job_row"] for r in demo_jobs.values() if r["job_row"]["user_id"] == user.id]

    result = get_admin_client().table("jobs").select("*").eq("user_id", user.id).execute()
    return result.data or []
    if settings.demo_mode:
        record = demo_jobs.get(job_id)
        if not record:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Job not found.")
        return record["job_row"], JobAnalysisSchema.model_validate(record["analysis"])

    job_result = (
        get_admin_client().table("jobs").select("*").eq("id", job_id).eq("user_id", user.id).maybe_single().execute()
    )
    if not job_result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Job not found.")

    analysis_result = (
        get_admin_client().table("job_analysis").select("*").eq("job_id", job_id).maybe_single().execute()
    )
    if not analysis_result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Job analysis not found.")

    return job_result.data, JobAnalysisSchema.model_validate(analysis_result.data["analysis_json"])
