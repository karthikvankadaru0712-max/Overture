from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import assistant, auth, email, jobs, profile, recommendations, resume
from app.config import settings

app = FastAPI(
    title="Overture API",
    description="AI career intelligence, job matching, and ATS resume platform.",
    version="0.1.0",
)

allowed_origins = list(dict.fromkeys([*settings.cors_origins, settings.frontend_url]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https?://localhost:\d+",  # Local Vite may bind to 5174+ if 5173 is taken
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "demo_mode": settings.demo_mode,
        "ai_provider": settings.ai_provider,
    }


app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(profile.router, prefix="/api/profile", tags=["profile"])
# recommendations MUST be included before jobs: both share the /api/jobs
# prefix, and jobs.py has a dynamic /{job_id} route that would otherwise
# swallow "/api/jobs/recommended" as if "recommended" were a job id.
app.include_router(recommendations.router, prefix="/api/jobs", tags=["recommendations"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["jobs"])
app.include_router(resume.router, prefix="/api/resume", tags=["resume"])
app.include_router(assistant.router, prefix="/api/assistant", tags=["assistant"])
app.include_router(email.router, prefix="/api/email", tags=["email"])
# app.include_router(resume.router, prefix="/api/resume", tags=["resume"])
# app.include_router(skills.router, prefix="/api/skills", tags=["skills"])
# app.include_router(recommendations.router, prefix="/api/jobs", tags=["recommendations"])
# app.include_router(email.router, prefix="/api/email", tags=["email"])
# app.include_router(assistant.router, prefix="/api/assistant", tags=["assistant"])
