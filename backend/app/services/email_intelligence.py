"""
Fetches recent messages from a connected inbox, keeps only ones that look
like job/internship opportunities, and runs the same AI extraction used for
job postings on each one. This is the real integration structure per
Section 18–19 of the spec; it hasn't been exercised against live Gmail/
Outlook accounts in this environment (no network access here), so treat it
as thoroughly-written-but-unverified until tested against a real connected
inbox — see the README's "Testing email integration" note.
"""

import re

import httpx

from app.ai.schemas.job_analysis import JobAnalysisSchema
from app.services.ai_service import AIServiceError, extract_job_analysis

_URL_RE = re.compile(r"https?://\S+")
_DEADLINE_RE = re.compile(r"(?:deadline|apply by|closes on)[:\s]*([A-Za-z0-9,\s]{4,24})", re.IGNORECASE)

GMAIL_QUERY = "subject:(internship OR job OR opportunity OR hiring OR position OR careers)"
OUTLOOK_SEARCH = "internship OR job OR opportunity OR hiring OR position"


def _looks_like_opportunity(analysis: JobAnalysisSchema) -> bool:
    return bool(analysis.job_title or analysis.company or analysis.required_skills)


async def fetch_gmail_candidates(access_token: str, max_results: int = 10) -> list[dict]:
    headers = {"Authorization": f"Bearer {access_token}"}
    async with httpx.AsyncClient(timeout=15) as client:
        list_resp = await client.get(
            "https://gmail.googleapis.com/gmail/v1/users/me/messages",
            headers=headers,
            params={"q": GMAIL_QUERY, "maxResults": max_results},
        )
        list_resp.raise_for_status()
        message_ids = [m["id"] for m in list_resp.json().get("messages", [])]

        candidates = []
        for mid in message_ids:
            msg_resp = await client.get(
                f"https://gmail.googleapis.com/gmail/v1/users/me/messages/{mid}",
                headers=headers,
                params={"format": "metadata", "metadataHeaders": "Subject"},
            )
            msg_resp.raise_for_status()
            data = msg_resp.json()
            subject = next(
                (h["value"] for h in data.get("payload", {}).get("headers", []) if h["name"] == "Subject"), ""
            )
            candidates.append({"id": mid, "text": f"{subject}\n{data.get('snippet', '')}"})
        return candidates


async def fetch_outlook_candidates(access_token: str, max_results: int = 10) -> list[dict]:
    headers = {"Authorization": f"Bearer {access_token}"}
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(
            "https://graph.microsoft.com/v1.0/me/messages",
            headers=headers,
            params={"$search": f'"{OUTLOOK_SEARCH}"', "$select": "id,subject,bodyPreview", "$top": max_results},
        )
        resp.raise_for_status()
        messages = resp.json().get("value", [])
        return [{"id": m["id"], "text": f"{m.get('subject', '')}\n{m.get('bodyPreview', '')}"} for m in messages]


async def extract_opportunities(candidates: list[dict], provider: str) -> list[dict]:
    """Runs AI extraction on each candidate email and keeps only genuine-looking opportunities."""
    results = []
    for c in candidates:
        try:
            analysis = await extract_job_analysis(c["text"])
        except AIServiceError:
            continue
        if not _looks_like_opportunity(analysis):
            continue

        url_match = _URL_RE.search(c["text"])
        deadline_match = _DEADLINE_RE.search(c["text"])

        results.append(
            {
                "provider": provider,
                "message_reference": c["id"],
                "company": analysis.company,
                "job_title": analysis.job_title,
                "job_url": url_match.group(0) if url_match else None,
                "deadline": deadline_match.group(1).strip() if deadline_match else None,
                "analysis": analysis,
            }
        )
    return results
