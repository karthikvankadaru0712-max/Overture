"""
Recommends among the jobs the student has already analyzed, ranked by
current match against their profile — every recommendation is explained
(Section 20: "why this job matches you" / "what you're missing"), never a
silent score. There is no live external job-board integration in scope yet
(the master spec doesn't name a concrete source), so this is the honest,
fully-working version of "recommend opportunities": as the student adds
more skills or analyzes more jobs, these rankings update live.
"""

from fastapi import APIRouter, Depends

from app.schemas.job import RecommendedJobOut
from app.services import job_matcher, job_repository, skill_gap as skill_gap_service
from app.utils.security import get_current_user

router = APIRouter()


@router.get("/recommended", response_model=list[RecommendedJobOut])
def get_recommended_jobs(user=Depends(get_current_user)):
    jobs = job_repository.list_jobs(user)
    bundle = job_repository.get_student_bundle(user)
    skill_names = [s["skill_name"] for s in bundle["skills"]]

    recommendations = []
    for job_row in jobs:
        _, analysis = job_repository.load_job(job_row["id"], user)
        match = job_matcher.compute_match(
            student_skills=skill_names,
            student_education=bundle["education"],
            student_projects=bundle["projects"],
            student_experience=bundle["experience"],
            analysis=analysis,
        )
        gaps = skill_gap_service.compute_skill_gaps(skill_names, analysis)
        critical_missing = [g["skill"] for g in gaps if g["status"] == "missing" and g["importance"] == "critical"]

        why = []
        if match["matched_required_skills"]:
            why.append(f"You already have {len(match['matched_required_skills'])} of the required skills.")
        if match["breakdown"]["project_match"] >= 60:
            why.append("Your projects use technology this role asks for.")
        if match["breakdown"]["education_match"] == 100:
            why.append("Your education matches what's required.")
        if not why:
            why.append("Partial overlap with your current profile.")

        recommendations.append(
            RecommendedJobOut(
                job_id=job_row["id"],
                job_title=analysis.job_title,
                company=analysis.company,
                location=analysis.location,
                overall_match=match["overall_match"],
                why_it_matches=why,
                whats_missing=critical_missing,
            )
        )

    recommendations.sort(key=lambda r: r.overall_match, reverse=True)
    return recommendations
