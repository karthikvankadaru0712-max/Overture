from pydantic import BaseModel


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class ChatIn(BaseModel):
    message: str
    job_id: str | None = None
    resume_id: str | None = None
    history: list[ChatMessage] = []


class ChatOut(BaseModel):
    reply: str
