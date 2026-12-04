from datetime import date, datetime

from pydantic import BaseModel, Field


# ── Education ──────────────────────────────────────────────
class EducationIn(BaseModel):
    institution: str
    degree: str | None = None
    branch: str | None = None
    start_year: int | None = None
    graduation_year: int | None = None
    cgpa: float | None = Field(default=None, ge=0, le=10)
    coursework: list[str] = []


class EducationOut(EducationIn):
    id: str
    user_id: str
    created_at: datetime | str
    updated_at: datetime | str


# ── Skills ─────────────────────────────────────────────────
class SkillIn(BaseModel):
    skill_name: str
    category: str | None = None
    proficiency: str | None = Field(default=None, pattern="^(beginner|intermediate|advanced|expert)$")
    years_experience: float | None = Field(default=None, ge=0, le=50)


class SkillOut(SkillIn):
    id: str
    user_id: str
    created_at: datetime | str
    updated_at: datetime | str


# ── Projects ───────────────────────────────────────────────
class ProjectIn(BaseModel):
    name: str
    description: str | None = None
    technologies: list[str] = []
    contribution: str | None = None
    impact: str | None = None
    github_url: str | None = None
    live_url: str | None = None


class ProjectOut(ProjectIn):
    id: str
    user_id: str
    created_at: datetime | str
    updated_at: datetime | str


# ── Experience ─────────────────────────────────────────────
class ExperienceIn(BaseModel):
    company: str
    role: str
    start_date: date | None = None
    end_date: date | None = None
    description: str | None = None
    technologies: list[str] = []


class ExperienceOut(ExperienceIn):
    id: str
    user_id: str
    created_at: datetime | str
    updated_at: datetime | str


# ── Certifications ─────────────────────────────────────────
class CertificationIn(BaseModel):
    name: str
    issuer: str | None = None
    issue_date: date | None = None
    credential_url: str | None = None


class CertificationOut(CertificationIn):
    id: str
    user_id: str
    created_at: datetime | str
    updated_at: datetime | str
