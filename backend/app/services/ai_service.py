import json
import re

from tenacity import retry, stop_after_attempt, wait_fixed

from app.ai.providers.factory import get_ai_provider
from app.ai.prompts.assistant import SYSTEM_PROMPT as ASSISTANT_SYSTEM_PROMPT, build_chat_prompt
from app.ai.prompts.job_analysis import SYSTEM_PROMPT, build_job_analysis_prompt
from app.ai.prompts.resume_improve import SYSTEM_PROMPT as IMPROVE_SYSTEM_PROMPT, build_improve_prompt
from app.ai.schemas.job_analysis import JobAnalysisSchema
from app.config import settings


class AIServiceError(Exception):
    """Raised when the AI provider fails or returns something we can't validate."""


def _strip_code_fences(text: str) -> str:
    # Some models wrap JSON in ```json ... ``` even when told not to.
    match = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
    return match.group(1) if match else text


@retry(stop=stop_after_attempt(2), wait=wait_fixed(1), reraise=True)
async def extract_job_analysis(raw_text: str) -> JobAnalysisSchema:
    provider = get_ai_provider()
    user_prompt = build_job_analysis_prompt(raw_text)

    try:
        raw_response = await provider.complete(SYSTEM_PROMPT, user_prompt)
    except Exception as exc:  # noqa: BLE001 — any provider failure becomes a clean domain error
        raise AIServiceError("The AI service didn't respond. Please try again.") from exc

    cleaned = _strip_code_fences(raw_response).strip()

    try:
        parsed = json.loads(cleaned)
        return JobAnalysisSchema.model_validate(parsed)
    except Exception as exc:  # noqa: BLE001
        raise AIServiceError("The AI response couldn't be understood. Please try again.") from exc


def _demo_improve(text: str, action: str) -> str:
    """
    Demo-mode text rewriting with no AI call at all. Deliberately does NOT
    fabricate metrics or achievements even as a demo — that would undercut
    the product's own truthfulness promise (Section 14) the moment someone
    tries the feature without a real AI key configured.
    """
    text = text.strip()
    if not text:
        return text

    if action == "shorten":
        first_sentence = re.split(r"(?<=[.!?])\s+", text)[0]
        return first_sentence
    if action == "add_metrics":
        if re.search(r"\d", text):
            return text
        return f"{text.rstrip('.')} [add a specific number — e.g. users, % improvement, time saved]."
    if action == "impactful":
        return text if text[0].isupper() else text[0].upper() + text[1:]
    # "improve" and "rewrite" fall back to a light touch-up in demo mode —
    # real rephrasing needs a real model, which is exactly what connecting
    # an AI provider unlocks.
    cleaned = re.sub(r"\s+", " ", text).strip()
    return cleaned if cleaned.endswith((".", "!", "?")) else cleaned + "."


def _demo_chat_reply(context_block: str, message: str) -> str:
    """
    Demo-mode replies are rule-based but genuinely reference the context
    given — they're not a lorem-ipsum stub — so the feature is honestly
    demonstrable without an AI key, and never invents facts about the
    student's profile the way a hallucinating stub response would risk.
    """
    lower = message.lower()

    if "suitable" in lower or "should i apply" in lower or "am i ready" in lower:
        if "Overall match" in context_block:
            pct = context_block.split("Overall match: ")[1].split("%")[0]
            return (
                f"Based on your current profile, you're at {pct}% match for this role. "
                "That's a reasonable starting point — check the skill gaps for what would move the needle most."
            )
        return "Analyze a specific job first and I can tell you how well you match it."

    if "learn" in lower or "focus" in lower or "should i study" in lower:
        if "Missing skills:" in context_block:
            missing = context_block.split("Missing skills: ")[1].split("\n")[0]
            if missing and missing != "none":
                first = missing.split(",")[0].strip()
                return f"Start with {first} — it's the highest-priority gap for this role right now."
        return "You're not missing anything critical for the job you're currently looking at."

    if "ats" in lower or "score" in lower:
        if "ATS score" in context_block:
            score = context_block.split("ATS score: ")[1].split("/")[0]
            return (
                f"Your resume's ATS score is {score}/100. The biggest lever is usually keyword coverage — "
                "make sure the skills and terms from the posting actually appear in your resume, not just your head."
            )
        return "Generate a resume for a specific job first and I can break down its ATS score for you."

    if "project" in lower:
        return "Lead with whichever project uses the most technology this specific job asks for — check the job's required skills list against your project tech stacks."

    return (
        "I can help with whether you're a fit for a role, what to learn next, why your ATS score is what it is, "
        "or which project to lead with — ask me one of those about a job you've analyzed."
    )


async def get_chat_reply(context_block: str, history: list[dict], message: str) -> str:
    if settings.demo_mode:
        return _demo_chat_reply(context_block, message)

    provider = get_ai_provider()
    user_prompt = build_chat_prompt(context_block, history, message)

    try:
        raw = await provider.complete(ASSISTANT_SYSTEM_PROMPT, user_prompt, json_mode=False)
    except Exception as exc:  # noqa: BLE001
        raise AIServiceError("The assistant didn't respond. Please try again.") from exc

    return _strip_code_fences(raw).strip()


async def improve_text(text: str, action: str) -> str:
    if settings.demo_mode:
        return _demo_improve(text, action)

    provider = get_ai_provider()
    user_prompt = build_improve_prompt(text, action)

    try:
        raw_response = await provider.complete(IMPROVE_SYSTEM_PROMPT, user_prompt, json_mode=False)
    except Exception as exc:  # noqa: BLE001
        raise AIServiceError("The AI service didn't respond. Please try again.") from exc

    return _strip_code_fences(raw_response).strip().strip('"')
