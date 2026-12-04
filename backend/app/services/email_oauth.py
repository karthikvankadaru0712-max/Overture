"""
Google and Microsoft OAuth2 authorization-code flows, implemented directly
via httpx rather than a heavier OAuth SDK. Requests the minimum read-only
scope needed for each provider (Section 18: least-privilege scopes, never
the account password) and never touches anything but reading messages.
"""

import httpx

from app.config import settings

GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token"
GOOGLE_SCOPE = "https://www.googleapis.com/auth/gmail.readonly"

MICROSOFT_AUTH_ENDPOINT = "https://login.microsoftonline.com/common/oauth2/v2.0/authorize"
MICROSOFT_TOKEN_ENDPOINT = "https://login.microsoftonline.com/common/oauth2/v2.0/token"
MICROSOFT_SCOPE = "offline_access Mail.Read"


class OAuthConfigError(Exception):
    """Raised when a provider's client id/secret isn't configured."""


def build_google_auth_url(state: str) -> str:
    if not settings.google_client_id:
        raise OAuthConfigError("Google OAuth isn't configured (GOOGLE_CLIENT_ID missing).")
    params = {
        "client_id": settings.google_client_id,
        "redirect_uri": f"{settings.backend_url}/api/email/callback/google",
        "response_type": "code",
        "scope": GOOGLE_SCOPE,
        "access_type": "offline",
        "prompt": "consent",
        "state": state,
    }
    query = "&".join(f"{k}={httpx.QueryParams({k: v})[k]}" for k, v in params.items())
    return f"{GOOGLE_AUTH_ENDPOINT}?{query}"


def build_microsoft_auth_url(state: str) -> str:
    if not settings.microsoft_client_id:
        raise OAuthConfigError("Microsoft OAuth isn't configured (MICROSOFT_CLIENT_ID missing).")
    params = {
        "client_id": settings.microsoft_client_id,
        "redirect_uri": f"{settings.backend_url}/api/email/callback/microsoft",
        "response_type": "code",
        "scope": MICROSOFT_SCOPE,
        "state": state,
    }
    query = "&".join(f"{k}={httpx.QueryParams({k: v})[k]}" for k, v in params.items())
    return f"{MICROSOFT_AUTH_ENDPOINT}?{query}"


async def exchange_google_code(code: str) -> dict:
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(
            GOOGLE_TOKEN_ENDPOINT,
            data={
                "code": code,
                "client_id": settings.google_client_id,
                "client_secret": settings.google_client_secret,
                "redirect_uri": f"{settings.backend_url}/api/email/callback/google",
                "grant_type": "authorization_code",
            },
        )
    response.raise_for_status()
    return response.json()  # {access_token, refresh_token, expires_in, scope, ...}


async def exchange_microsoft_code(code: str) -> dict:
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(
            MICROSOFT_TOKEN_ENDPOINT,
            data={
                "code": code,
                "client_id": settings.microsoft_client_id,
                "client_secret": settings.microsoft_client_secret,
                "redirect_uri": f"{settings.backend_url}/api/email/callback/microsoft",
                "grant_type": "authorization_code",
                "scope": MICROSOFT_SCOPE,
            },
        )
    response.raise_for_status()
    return response.json()
