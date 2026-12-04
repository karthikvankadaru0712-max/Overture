from abc import ABC, abstractmethod


class AIProvider(ABC):
    """
    Every provider takes a system prompt + user prompt and returns raw text.
    When json_mode is True, the provider should ask the underlying API for a
    JSON response where supported (job analysis). When False, it's a plain
    text response (resume rewrite actions). Callers are responsible for
    parsing/validating the result either way.
    """

    @abstractmethod
    async def complete(self, system_prompt: str, user_prompt: str, json_mode: bool = True) -> str:
        ...
