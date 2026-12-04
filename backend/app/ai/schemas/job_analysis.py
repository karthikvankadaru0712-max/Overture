from pydantic import BaseModel, Field


class JobAnalysisSchema(BaseModel):
    """
    The exact shape every AI provider must return for a job posting. Used to
    validate whatever the model produces before it's trusted anywhere else in
    the app — if this fails to parse, the analysis is treated as failed
    rather than silently passing through malformed data.
    """

    job_title: str = ""
    company: str = ""
    location: str = ""
    employment_type: str = ""
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    responsibilities: list[str] = Field(default_factory=list)
    education_requirements: list[str] = Field(default_factory=list)
    experience_requirements: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    soft_skills: list[str] = Field(default_factory=list)
    keywords: list[str] = Field(default_factory=list)
