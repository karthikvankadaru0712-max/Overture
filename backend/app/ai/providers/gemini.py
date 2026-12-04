import httpx

from app.ai.providers.base import AIProvider
from app.config import settings

_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"


class GeminiProvider(AIProvider):
    async def complete(self, system_prompt: str, user_prompt: str, json_mode: bool = True) -> str:
        generation_config = {"temperature": 0.2}
        if json_mode:
            generation_config["responseMimeType"] = "application/json"

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                _ENDPOINT,
                params={"key": settings.gemini_api_key},
                json={
                    "system_instruction": {"parts": [{"text": system_prompt}]},
                    "contents": [{"parts": [{"text": user_prompt}]}],
                    "generationConfig": generation_config,
                },
            )
        response.raise_for_status()
        data = response.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]
