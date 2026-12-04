from datetime import datetime

from pydantic import BaseModel, HttpUrl, field_validator


class ProfileOut(BaseModel):
    id: str
    user_id: str
    full_name: str | None = None
    email: str | None = None
    phone: str | None = None
    location: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None
    leetcode_url: str | None = None
    hackerrank_url: str | None = None
    career_summary: str | None = None
    onboarding_completed: bool = False
    created_at: datetime | str
    updated_at: datetime | str


class OnboardingIn(BaseModel):
    full_name: str
    location: str | None = None
    career_summary: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None

    @field_validator("linkedin_url", "github_url", "portfolio_url")
    @classmethod
    def validate_optional_url(cls, v: str | None) -> str | None:
        if v in (None, ""):
            return None
        # Raises if invalid; we just want validation, not the coerced type.
        HttpUrl(v)
        return v


class ProfileUpdateIn(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    location: str | None = None
    career_summary: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None
    leetcode_url: str | None = None
    hackerrank_url: str | None = None
