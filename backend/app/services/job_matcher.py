"""
Computes a Student vs. Job match score from measurable overlaps between the
student's profile and the job's extracted requirements — never by asking an
LLM to output a number. Every sub-score here can be explained by pointing at
exactly what did or didn't overlap.
"""

from app.ai.schemas.job_analysis import JobAnalysisSchema


def _normalize(items: list[str]) -> set[str]:
    return {i.strip().lower() for i in items if i and i.strip()}


def _overlap_ratio(required: set[str], have: set[str]) -> tuple[float, list[str], list[str]]:
    """Returns (ratio 0-1, matched items, missing items), using substring matching
    so 'React' matches 'React.js' and similar near-variants."""
    if not required:
        return 1.0, [], []

    matched, missing = [], []
    for req in required:
        if any(req in h or h in req for h in have):
            matched.append(req)
        else:
            missing.append(req)

    ratio = len(matched) / len(required)
    return ratio, matched, missing


def compute_match(
    *,
    student_skills: list[str],
    student_education: list[dict],
    student_projects: list[dict],
    student_experience: list[dict],
    analysis: JobAnalysisSchema,
) -> dict:
    skills_have = _normalize(student_skills)

    # Required skills carry more weight than preferred ones; both feed the
    # same "skills match" number since that's what the student sees first.
    required = _normalize(analysis.required_skills)
    preferred = _normalize(analysis.preferred_skills)

    req_ratio, req_matched, req_missing = _overlap_ratio(required, skills_have)
    pref_ratio, pref_matched, _ = _overlap_ratio(preferred, skills_have)
    skills_score = round((req_ratio * 0.75 + pref_ratio * 0.25) * 100) if (required or preferred) else 100

    # Project match: do the student's projects mention the required tech?
    project_tech = _normalize([t for p in student_projects for t in (p.get("technologies") or [])])
    project_ratio, _, _ = _overlap_ratio(required, project_tech | skills_have)
    project_score = round(project_ratio * 100) if required else 100

    # Education match: does any degree/branch line mention what's required?
    edu_text = " ".join(
        f"{e.get('degree', '')} {e.get('branch', '')} {e.get('institution', '')}" for e in student_education
    ).lower()
    edu_reqs = analysis.education_requirements
    if not edu_reqs:
        education_score = 100
    else:
        hits = sum(1 for req in edu_reqs if any(word in edu_text for word in req.lower().split() if len(word) > 3))
        education_score = round(min(hits / len(edu_reqs), 1.0) * 100)

    # Experience match: rough proxy — any internship/experience rows present
    # at all covers "some experience" asks; for explicit "N years" asks we
    # just check whether the phrase is trivially satisfied by having *any*
    # relevant experience, since parsing "3 years" out of free text reliably
    # needs more than string matching and shouldn't pretend otherwise.
    exp_reqs = analysis.experience_requirements
    if not exp_reqs:
        experience_score = 100
    elif any("no prior" in r.lower() or "not required" in r.lower() for r in exp_reqs):
        experience_score = 100
    else:
        experience_score = 100 if student_experience else 40

    # Keyword match: how many of the extracted ATS keywords show up anywhere
    # in the student's own words (skills, project/experience descriptions).
    corpus = " ".join(
        student_skills
        + [p.get("description", "") or "" for p in student_projects]
        + [e.get("description", "") or "" for e in student_experience]
    ).lower()
    keywords = _normalize(analysis.keywords)
    if not keywords:
        keyword_score = 100
    else:
        hits = sum(1 for k in keywords if k in corpus)
        keyword_score = round((hits / len(keywords)) * 100)

    # Role alignment: overlap between the job title's words and the
    # student's skill/category vocabulary — a coarse signal, presented as
    # such rather than dressed up as something more precise.
    title_words = {w for w in analysis.job_title.lower().split() if len(w) > 3}
    role_score = 100 if not title_words else round(
        (len(title_words & {s.lower() for s in student_skills} ) / max(len(title_words), 1)) * 40 + 60
    )
    role_score = min(role_score, 100)

    breakdown = {
        "skills_match": skills_score,
        "project_match": project_score,
        "education_match": education_score,
        "experience_match": experience_score,
        "keyword_match": keyword_score,
        "role_alignment": role_score,
    }
    overall = round(sum(breakdown.values()) / len(breakdown))

    return {
        "overall_match": overall,
        "breakdown": breakdown,
        "matched_required_skills": req_matched,
        "missing_required_skills": req_missing,
        "matched_preferred_skills": pref_matched,
    }
