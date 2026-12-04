from datetime import datetime

from pydantic import BaseModel, Field

from app.ai.schemas.job_analysis import JobAnalysisSchema


class AnalyzeUrlIn(BaseModel):
    url: str


class AnalyzeTextIn(BaseModel):
    text: str = Field(min_length=1)


class MatchBreakdownOut(BaseModel):
    overall_match: int
    breakdown: dict[str, int]
    matched_required_skills: list[str]
    missing_required_skills: list[str]
    matched_preferred_skills: list[str]


class SkillGapOut(BaseModel):
    skill: str
    status: str
    importance: str
    recommendation: str | None


class LearningPlanStepOut(BaseModel):
    day: int
    focus: str


class JobSummaryOut(BaseModel):
    id: str
    job_title: str
    company: str
    created_at: datetime | str


class RecommendedJobOut(BaseModel):
    job_id: str
    job_title: str
    company: str
    location: str
    overall_match: int
    why_it_matches: list[str]
    whats_missing: list[str]


class JobOut(BaseModel):
    id: str
    user_id: str
    url: str | None = None
    source: str
    job_title: str
    company: str
    location: str
    employment_type: str
    description: str | None = None
    created_at: datetime | str
    analysis: JobAnalysisSchema
    match: MatchBreakdownOut
    skill_gaps: list[SkillGapOut]
