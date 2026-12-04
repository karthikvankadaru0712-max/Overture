"""
Builds resume content for a specific job from the student's existing,
truthful profile data. This module only ever selects, reorders, and lightly
reshapes (e.g. splitting a description into bullets) what the student has
already entered — it never invents a skill, project, employer, or
achievement, per the spec's Section 14 rules.
"""

import re

from app.ai.schemas.job_analysis import JobAnalysisSchema
from app.services.job_matcher import _normalize


def _relevance(technologies: list[str], required: set[str], preferred: set[str]) -> int:
    tech = _normalize(technologies)
    return sum(2 for t in tech if t in required) + sum(1 for t in tech if t in preferred)


def _sentences(text: str | None) -> list[str]:
    if not text:
        return []
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    return [p.strip() for p in parts if p.strip()]


def build_resume_content(
    *,
    profile: dict,
    education: list[dict],
    skills: list[dict],
    projects: list[dict],
    experience: list[dict],
    certifications: list[dict],
    analysis: JobAnalysisSchema,
) -> dict:
    required = _normalize(analysis.required_skills)
    preferred = _normalize(analysis.preferred_skills)

    # Skills: job-relevant ones first, everything else after, order preserved within each group.
    skill_names = [s["skill_name"] for s in skills]
    ranked_skills = sorted(
        skill_names,
        key=lambda name: (name.lower() not in required, name.lower() not in preferred),
    )

    # Projects: most relevant tech overlap first. Bullets are only ever the
    # student's own contribution/impact/description text, never generated text.
    ranked_projects = sorted(
        projects, key=lambda p: _relevance(p.get("technologies") or [], required, preferred), reverse=True
    )
    project_blocks = []
    for p in ranked_projects:
        bullets = [b for b in [p.get("contribution"), p.get("impact")] if b]
        bullets += _sentences(p.get("description"))
        project_blocks.append(
            {
                "name": p["name"],
                "technologies": p.get("technologies") or [],
                "github_url": p.get("github_url"),
                "live_url": p.get("live_url"),
                "bullets": bullets[:4] or ["No description on file yet — add one in your profile."],
            }
        )

    # Experience: most recent / most relevant first (relevance first, since
    # that's what a tailored resume optimizes for; recency is a fine tiebreak).
    ranked_experience = sorted(
        experience,
        key=lambda e: (_relevance(e.get("technologies") or [], required, preferred), e.get("start_date") or ""),
        reverse=True,
    )
    experience_blocks = []
    for e in ranked_experience:
        experience_blocks.append(
            {
                "company": e["company"],
                "role": e["role"],
                "start_date": e.get("start_date"),
                "end_date": e.get("end_date"),
                "technologies": e.get("technologies") or [],
                "bullets": _sentences(e.get("description")) or ["No description on file yet — add one in your profile."],
            }
        )

    return {
        "full_name": profile.get("full_name") or "",
        "email": profile.get("email") or "",
        "phone": profile.get("phone") or "",
        "location": profile.get("location") or "",
        "linkedin_url": profile.get("linkedin_url") or "",
        "github_url": profile.get("github_url") or "",
        "portfolio_url": profile.get("portfolio_url") or "",
        "summary": profile.get("career_summary") or "",
        "skills": ranked_skills,
        "education": [
            {
                "institution": e["institution"],
                "degree": e.get("degree") or "",
                "branch": e.get("branch") or "",
                "graduation_year": e.get("graduation_year"),
                "cgpa": e.get("cgpa"),
            }
            for e in education
        ],
        "projects": project_blocks,
        "experience": experience_blocks,
        "certifications": [
            {"name": c["name"], "issuer": c.get("issuer") or "", "issue_date": c.get("issue_date")}
            for c in certifications
        ],
    }
