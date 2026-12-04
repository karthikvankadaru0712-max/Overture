from datetime import datetime

from pydantic import BaseModel


class ConnectUrlOut(BaseModel):
    authorize_url: str


class EmailStatusOut(BaseModel):
    google_connected: bool
    microsoft_connected: bool


class EmailOpportunityOut(BaseModel):
    id: str
    provider: str
    company: str | None = None
    job_title: str | None = None
    job_url: str | None = None
    deadline: str | None = None
    match_score: int | None = None
    status: str
    created_at: datetime | str
