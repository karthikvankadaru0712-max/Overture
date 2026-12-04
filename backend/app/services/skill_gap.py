"""
Turns "required skills the student doesn't have" into a prioritized,
explained list, per the spec's explicit instruction NOT to tell students to
learn every technology in the job description.
"""

from app.ai.schemas.job_analysis import JobAnalysisSchema

_RECOMMENDATIONS = {
    # A small library of generic-but-concrete next steps per common skill.
    # Falls back to a sensible default for anything not listed.
    "aws": "Complete AWS's free Cloud Practitioner essentials course, then deploy one small project on it.",
    "docker": "Containerize one of your existing projects — that alone teaches 80% of what's asked for.",
    "kubernetes": "Learn Docker first if you haven't, then work through a beginner Kubernetes tutorial deploying a toy app.",
    "sql": "Practice on a free dataset (e.g. a SQLite sample DB) — focus on joins, aggregates, and indexes.",
    "react": "Rebuild one existing project's frontend in React — reimplementation teaches faster than tutorials.",
    "rest apis": "Build a small CRUD API and consume it from a simple frontend or script.",
    "git": "Use it properly on your next project: branches, PRs, and a clean commit history.",
    "typescript": "Convert an existing JavaScript project to TypeScript, file by file.",
}

_DEFAULT_RECOMMENDATION = "Build a small, focused project that uses this specifically — it's the fastest way to gain a genuine, mentionable claim."


def _importance(skill: str, required: set[str], preferred: set[str]) -> str:
    if skill in required:
        return "critical"
    if skill in preferred:
        return "important"
    return "useful"


def compute_skill_gaps(student_skills: list[str], analysis: JobAnalysisSchema) -> list[dict]:
    have = {s.strip().lower() for s in student_skills if s.strip()}
    required = {s.strip().lower() for s in analysis.required_skills if s.strip()}
    preferred = {s.strip().lower() for s in analysis.preferred_skills if s.strip()}

    all_asked = list(dict.fromkeys(analysis.required_skills + analysis.preferred_skills))  # de-duped, order-preserved

    gaps = []
    for skill in all_asked:
        key = skill.strip().lower()
        is_present = any(key in h or h in key for h in have)
        status = "strong" if is_present else "missing"

        gaps.append(
            {
                "skill": skill,
                "status": status,
                "importance": _importance(key, required, preferred),
                "recommendation": None if is_present else _RECOMMENDATIONS.get(key, _DEFAULT_RECOMMENDATION),
            }
        )

    # Show gaps first, ranked critical > important > useful, so the student
    # sees what matters most without having to sort a flat list themselves.
    order = {"critical": 0, "important": 1, "useful": 2}
    gaps.sort(key=lambda g: (g["status"] != "missing", order.get(g["importance"], 3)))
    return gaps


def generate_learning_plan(gaps: list[dict], days: int = 14) -> list[dict]:
    """
    A deterministic, template-driven plan — not an AI call — so it's
    available even with no AI provider configured, and always traceable
    back to specific gaps rather than generic advice.
    """
    missing = [g for g in gaps if g["status"] == "missing"]
    if not missing:
        return [{"day": 1, "focus": "You're covering every skill this role asks for — spend today polishing your resume for it instead."}]

    plan = []
    day = 1
    for gap in missing:
        skill = gap["skill"]
        steps = [
            f"Learn the fundamentals of {skill} — skim docs or a short intro course.",
            f"Build a small, focused exercise using {skill}.",
            f"Apply {skill} inside a real project of yours, even partially.",
        ]
        for step in steps:
            if day > days:
                break
            plan.append({"day": day, "focus": step})
            day += 1
        if day > days:
            break

    return plan
