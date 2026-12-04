from fastapi import APIRouter, Depends

from app.utils.security import get_current_user

router = APIRouter()


@router.get("/me")
def get_me(user=Depends(get_current_user)):
    """
    Confirms the bearer token is valid and identifies the caller. Sign-up,
    sign-in, sign-out, Google OAuth, and password reset are all handled
    directly by the frontend via supabase-js (Supabase's recommended pattern
    for browser clients) — this endpoint exists so the backend, too, can
    verify a session on any request that needs one.
    """
    return {"id": user.id, "email": user.email}
