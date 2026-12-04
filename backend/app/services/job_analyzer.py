from app.ai.schemas.job_analysis import JobAnalysisSchema
from app.scraping.cleaners import clean_text
from app.scraping.extractor import ScrapeBlockedError, fetch_job_page_text
from app.services.ai_service import extract_job_analysis


class JobInputError(Exception):
    """Raised for problems with what the user gave us — a bad URL, empty text, etc."""


async def resolve_raw_text(url: str | None, text: str | None) -> tuple[str, str]:
    """Returns (raw_text, source) where source is 'url' or 'pasted'."""
    if url:
        try:
            raw = await fetch_job_page_text(url)
        except ScrapeBlockedError as exc:
            raise JobInputError(str(exc)) from exc
        return raw, "url"

    if text and text.strip():
        return text, "pasted"

    raise JobInputError("Provide a job URL or paste the job description.")


async def analyze(raw_text: str) -> JobAnalysisSchema:
    cleaned = clean_text(raw_text)
    if len(cleaned) < 50:
        raise JobInputError("That doesn't look like enough text to analyze — try pasting the full description.")
    return await extract_job_analysis(cleaned)
