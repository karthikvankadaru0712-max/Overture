from datetime import datetime, timezone
from types import SimpleNamespace

DEMO_USER_ID = "00000000-0000-0000-0000-000000000001"

demo_user = SimpleNamespace(id=DEMO_USER_ID, email="demo@overture.app")


def demo_profile() -> dict:
    now = datetime.now(timezone.utc).isoformat()
    return {
        "id": "10000000-0000-0000-0000-000000000001",
        "user_id": DEMO_USER_ID,
        "full_name": "Demo Student",
        "email": "demo@overture.app",
        "phone": None,
        "location": "Bengaluru, India",
        "linkedin_url": "https://linkedin.com/in/demo",
        "github_url": "https://github.com/demo",
        "portfolio_url": None,
        "leetcode_url": None,
        "hackerrank_url": None,
        "career_summary": "Final-year CS student focused on backend systems. (Demo data)",
        "onboarding_completed": True,
        "created_at": now,
        "updated_at": now,
    }


def _demo_row(prefix: str, index: int, **fields) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    return {
        "id": f"demo-{prefix}-{index}",
        "user_id": DEMO_USER_ID,
        "created_at": now,
        "updated_at": now,
        **fields,
    }


# Mutable module-level lists: demo mode has no real database, so create/update/
# delete on these need somewhere to persist for the life of the dev process.
demo_education: list[dict] = [
    _demo_row(
        "education", 1,
        institution="PVP Siddhartha Institute of Technology",
        degree="B.Tech",
        branch="Computer Science",
        start_year=2022,
        graduation_year=2026,
        cgpa=8.4,
        coursework=["Data Structures", "Operating Systems", "DBMS"],
    )
]

demo_skills: list[dict] = [
    _demo_row("skill", 1, skill_name="Python", category="Language", proficiency="advanced", years_experience=2.5),
    _demo_row("skill", 2, skill_name="React", category="Frontend", proficiency="intermediate", years_experience=1.0),
    _demo_row("skill", 3, skill_name="SQL", category="Database", proficiency="intermediate", years_experience=1.5),
]

demo_projects: list[dict] = [
    _demo_row(
        "project", 1,
        name="Campus Event Tracker",
        description="A web app for students to discover and RSVP to campus events.",
        technologies=["React", "FastAPI", "PostgreSQL"],
        contribution="Built the full backend and half the frontend.",
        impact="Used by 400+ students in the first semester.",
        github_url="https://github.com/demo/campus-events",
        live_url=None,
    )
]

demo_experience: list[dict] = [
    _demo_row(
        "experience", 1,
        company="Localhost Labs",
        role="Backend Intern",
        start_date="2025-05-01",
        end_date="2025-07-31",
        description="Built internal REST APIs and wrote integration tests.",
        technologies=["Python", "FastAPI", "Docker"],
    )
]

demo_certifications: list[dict] = [
    _demo_row(
        "certification", 1,
        name="AWS Certified Cloud Practitioner",
        issuer="Amazon Web Services",
        issue_date="2025-03-15",
        credential_url=None,
    )
]

# Analyzed jobs created during a demo session, keyed by job id. Cleared on
# process restart, same as the other demo lists above.
demo_jobs: dict[str, dict] = {}

# Generated resumes created during a demo session, keyed by resume id.
demo_resumes: dict[str, dict] = {}

# Which providers the demo user has "connected" — no real OAuth in demo
# mode, connecting just flips this so the feature is fully clickable.
demo_email_connections: set[str] = set()

demo_email_opportunities: list[dict] = [
    _demo_row(
        "email-opp", 1,
        provider="google",
        message_reference="demo-msg-1",
        company="Google",
        job_title="Software Engineer Intern",
        job_url="https://careers.google.com/jobs/results/",
        deadline="Rolling",
        match_score=94,
        status="new",
    ),
    _demo_row(
        "email-opp", 2,
        provider="google",
        message_reference="demo-msg-2",
        company="Company X",
        job_title="Data Analyst Intern",
        job_url=None,
        deadline="Oct 15",
        match_score=71,
        status="new",
    ),
]
