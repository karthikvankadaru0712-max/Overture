from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Supabase
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""

    # AI providers
    ai_provider: Literal["gemini", "openai", "groq", "mock"] = "mock"
    gemini_api_key: str = ""
    openai_api_key: str = ""
    groq_api_key: str = ""

    # OAuth
    google_client_id: str = ""
    google_client_secret: str = ""
    microsoft_client_id: str = ""
    microsoft_client_secret: str = ""

    # App
    backend_url: str = "http://localhost:8000"
    frontend_url: str = "http://localhost:5173"
    cors_origins: list[str] = ["http://localhost:5173"]

    @property
    def demo_mode(self) -> bool:
        """
        Demo mode is automatic: if no real Supabase project or AI provider key
        is configured, the app falls back to realistic sample data rather
        than failing. See services/*.py for where this is honored.
        """
        return not self.supabase_url or self.ai_provider == "mock"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
