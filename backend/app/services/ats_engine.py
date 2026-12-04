"""
Computes an ATS score from measurable factors, per the spec's explicit
instruction NOT to ask an LLM to simply return "ATS score = 95". Every
component here is derived from actual overlaps and structural checks, and
the breakdown is returned so the UI can explain exactly how the number was
reached.
"""

from app.ai.schemas.job_analysis import JobAnalysisSchema
from app.services.job_matcher import _normalize, _overlap_ratio

WEIGHTS = {
    "keyword_coverage": 0.25,
    "skill_alignment": 0.25,
    "role_relevance": 0.20,
    "section_completeness": 0.10,
    "experience_relevance": 0.10,
    "formatting": 0.10,
}


def _resume_full_text(content: dict) -> str:
    parts = [content.get("summary", "")]
    parts += content.get("skills", [])
    for p in content.get("projects", []):
        parts.append(p.get("name", ""))
        parts += p.get("bullets", [])
    for e in content.get("experience", []):
        parts.append(f"{e.get('role', '')} {e.get('company', '')}")
        parts += e.get("bullets", [])
    return " ".join(parts).lower()


def _resume_tech_stack(content: dict) -> set[str]:
    tech: list[str] = []
    for p in content.get("projects", []):
        tech += p.get("technologies") or []
    for e in content.get("experience", []):
        tech += e.get("technologies") or []
    return _normalize(tech)


def compute_ats_score(content: dict, analysis: JobAnalysisSchema) -> dict:
    full_text = _resume_full_text(content)

    # Keyword coverage: how many of the posting's ATS keywords appear anywhere in the resume.
    keywords = _normalize(analysis.keywords)
    if not keywords:
        keyword_coverage = 100
    else:
        hits = sum(1 for k in keywords if k in full_text)
        keyword_coverage = round((hits / len(keywords)) * 100)

    # Skill alignment: required + preferred skills present in the resume's skill list.
    resume_skills = _normalize(content.get("skills", []))
    required = _normalize(analysis.required_skills)
    preferred = _normalize(analysis.preferred_skills)
    req_ratio, _, _ = _overlap_ratio(required, resume_skills)
    pref_ratio, _, _ = _overlap_ratio(preferred, resume_skills)
    skill_alignment = round((req_ratio * 0.75 + pref_ratio * 0.25) * 100) if (required or preferred) else 100

    # Role relevance: does the job title's vocabulary show up anywhere in the resume?
    title_words = {w for w in analysis.job_title.lower().split() if len(w) > 3}
    role_relevance = 100 if not title_words else round(
        (sum(1 for w in title_words if w in full_text) / len(title_words)) * 100
    )

    # Section completeness: are the sections a recruiter/ATS expects actually present?
    expected_sections = ["summary", "skills", "education", "projects", "experience"]
    filled = sum(1 for s in expected_sections if content.get(s))
    section_completeness = round((filled / len(expected_sections)) * 100)

    # Experience relevance: do projects/experience mention the required tech stack?
    exp_tech = _resume_tech_stack(content)
    exp_ratio, _, _ = _overlap_ratio(required, exp_tech | resume_skills)
    experience_relevance = round(exp_ratio * 100) if required else 100

    # Formatting: our generator always produces single-column, structured,
    # heading-based output — the one thing that can knock this down is the
    # student editing a section into an unreasonably long wall of text,
    # which hurts real ATS parsing regardless of content.
    formatting = 100
    if len(content.get("summary", "")) > 700:
        formatting -= 20
    for p in content.get("projects", []) + content.get("experience", []):
        if any(len(b) > 300 for b in p.get("bullets", [])):
            formatting -= 10
            break

    breakdown = {
        "keyword_coverage": keyword_coverage,
        "skill_alignment": skill_alignment,
        "role_relevance": role_relevance,
        "section_completeness": section_completeness,
        "experience_relevance": experience_relevance,
        "formatting": max(formatting, 0),
    }

    overall = round(sum(breakdown[k] * WEIGHTS[k] for k in WEIGHTS))

    return {"score": overall, "breakdown": breakdown, "weights": WEIGHTS}
