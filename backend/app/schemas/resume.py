from datetime import datetime

from pydantic import BaseModel


class GenerateResumeIn(BaseModel):
    job_id: str
    title: str | None = None


class ProjectBlock(BaseModel):
    name: str
    technologies: list[str] = []
    github_url: str | None = None
    live_url: str | None = None
    bullets: list[str] = []


class ExperienceBlock(BaseModel):
    company: str
    role: str
    start_date: str | None = None
    end_date: str | None = None
    technologies: list[str] = []
    bullets: list[str] = []


class EducationBlock(BaseModel):
    institution: str
    degree: str = ""
    branch: str = ""
    graduation_year: int | None = None
    cgpa: float | None = None


class CertificationBlock(BaseModel):
    name: str
    issuer: str = ""
    issue_date: str | None = None


class ResumeContent(BaseModel):
    full_name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin_url: str = ""
    github_url: str = ""
    portfolio_url: str = ""
    summary: str = ""
    skills: list[str] = []
    education: list[EducationBlock] = []
    projects: list[ProjectBlock] = []
    experience: list[ExperienceBlock] = []
    certifications: list[CertificationBlock] = []


class ATSScoreOut(BaseModel):
    score: int
    breakdown: dict[str, int]
    weights: dict[str, float]


class ResumeOut(BaseModel):
    id: str
    user_id: str
    job_id: str
    title: str
    content: ResumeContent
    ats_score: ATSScoreOut
    version: int
    created_at: datetime | str
    updated_at: datetime | str


class ResumeUpdateIn(BaseModel):
    title: str | None = None
    content: ResumeContent


class ImproveTextIn(BaseModel):
    text: str
    action: str = "improve"  # improve | shorten | impactful | add_metrics | rewrite


class ImproveTextOut(BaseModel):
    text: str
