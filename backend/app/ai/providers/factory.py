from functools import lru_cache

from app.ai.providers.base import AIProvider
from app.ai.providers.gemini import GeminiProvider
from app.ai.providers.groq import GroqProvider
from app.ai.providers.mock import MockProvider
from app.ai.providers.openai_provider import OpenAIProvider
from app.config import settings


@lru_cache
def get_ai_provider() -> AIProvider:
    provider = {
        "gemini": GeminiProvider,
        "openai": OpenAIProvider,
        "groq": GroqProvider,
        "mock": MockProvider,
    }.get(settings.ai_provider, MockProvider)

    return provider()
