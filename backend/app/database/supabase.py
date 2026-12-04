from functools import lru_cache

from supabase import create_client, Client

from app.config import settings


@lru_cache
def get_admin_client() -> Client:
    """
    Service-role client. Bypasses RLS, so every query built on top of this
    must manually scope by the authenticated user's id (see utils/security.py)
    — RLS in Postgres is the real boundary, this is defense in depth on the
    application side.
    """
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
