import httpx

from app.ai.providers.base import AIProvider
from app.config import settings

_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions"


class GroqProvider(AIProvider):
    async def complete(self, system_prompt: str, user_prompt: str, json_mode: bool = True) -> str:
        body = {
            "model": "llama-3.3-70b-versatile",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.2,
        }
        if json_mode:
            body["response_format"] = {"type": "json_object"}

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                _ENDPOINT,
                headers={"Authorization": f"Bearer {settings.groq_api_key}"},
                json=body,
            )
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"]
