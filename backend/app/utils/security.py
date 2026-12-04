from fastapi import Header, HTTPException, status

from app.config import settings
from app.database.supabase import get_admin_client
from app.utils.demo_data import demo_user


async def get_current_user(authorization: str | None = Header(default=None)):
    """
    Verifies the bearer token against Supabase Auth and returns the user.
    In demo mode (no Supabase project configured), returns a fixed demo user
    so every protected endpoint still works end-to-end with sample data.

    Frontend sends: Authorization: Bearer <supabase access token>
    """
    if settings.demo_mode:
        return demo_user

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing authentication token")

    token = authorization.removeprefix("Bearer ").strip()

    try:
        response = get_admin_client().auth.get_user(token)
    except Exception:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired session")

    if not response or not response.user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired session")

    return response.user
