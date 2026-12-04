from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import RedirectResponse

from app.config import settings
from app.database.supabase import get_admin_client
from app.schemas.email import ConnectUrlOut, EmailOpportunityOut, EmailStatusOut
from app.services import email_intelligence, email_oauth
from app.services.job_matcher import compute_match
from app.services import job_repository
from app.utils.demo_data import demo_email_connections, demo_email_opportunities
from app.utils.oauth_state import InvalidStateError, make_state, verify_state
from app.utils.security import get_current_user

router = APIRouter()


@router.get("/status", response_model=EmailStatusOut)
def get_status(user=Depends(get_current_user)):
    if settings.demo_mode:
        return EmailStatusOut(
            google_connected="google" in demo_email_connections,
            microsoft_connected="microsoft" in demo_email_connections,
        )
    result = get_admin_client().table("email_connections").select("provider").eq("user_id", user.id).execute()
    providers = {row["provider"] for row in (result.data or [])}
    return EmailStatusOut(google_connected="google" in providers, microsoft_connected="microsoft" in providers)


@router.get("/connect", response_model=ConnectUrlOut)
def connect(provider: str = Query(pattern="^(google|microsoft)$"), user=Depends(get_current_user)):
    if settings.demo_mode:
        # No real OAuth app configured — simulate an instant, obviously-fake
        # connection so the feature is fully clickable in demo mode, per
        # Section 28. A real deployment always goes through the real flow.
        demo_email_connections.add(provider)
        return ConnectUrlOut(authorize_url=f"{settings.frontend_url}/email-opportunities?connected={provider}&demo=1")

    state = make_state(user.id)
    try:
        url = email_oauth.build_google_auth_url(state) if provider == "google" else email_oauth.build_microsoft_auth_url(state)
    except email_oauth.OAuthConfigError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc
    return ConnectUrlOut(authorize_url=url)


async def _handle_callback(provider: str, code: str, state: str):
    try:
        user_id = verify_state(state)
    except InvalidStateError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc)) from exc

    tokens = await (email_oauth.exchange_google_code(code) if provider == "google" else email_oauth.exchange_microsoft_code(code))
    expires_in = tokens.get("expires_in")
    expires_at = (
        datetime.now(timezone.utc).timestamp() + expires_in if expires_in else None
    )

    get_admin_client().table("email_connections").upsert(
        {
            "user_id": user_id,
            "provider": provider,
            "access_token": tokens["access_token"],
            "refresh_token": tokens.get("refresh_token"),
            "token_expires_at": (
                datetime.fromtimestamp(expires_at, tz=timezone.utc).isoformat() if expires_at else None
            ),
            "scope": tokens.get("scope"),
        },
        on_conflict="user_id,provider",
    ).execute()

    return RedirectResponse(url=f"{settings.frontend_url}/email-opportunities?connected={provider}")


@router.get("/callback/google")
async def callback_google(code: str, state: str):
    return await _handle_callback("google", code, state)


@router.get("/callback/microsoft")
async def callback_microsoft(code: str, state: str):
    return await _handle_callback("microsoft", code, state)


@router.post("/sync", response_model=list[EmailOpportunityOut])
async def sync(user=Depends(get_current_user)):
    if settings.demo_mode:
        if not demo_email_connections:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Connect an inbox first.")
        return [EmailOpportunityOut(**o) for o in demo_email_opportunities]

    connections = (
        get_admin_client().table("email_connections").select("*").eq("user_id", user.id).execute().data or []
    )
    if not connections:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Connect an inbox first.")

    bundle = job_repository.get_student_bundle(user)
    skill_names = [s["skill_name"] for s in bundle["skills"]]

    new_opportunities = []
    for conn in connections:
        provider = conn["provider"]
        try:
            candidates = (
                await email_intelligence.fetch_gmail_candidates(conn["access_token"])
                if provider == "google"
                else await email_intelligence.fetch_outlook_candidates(conn["access_token"])
            )
            extracted = await email_intelligence.extract_opportunities(candidates, provider)
        except Exception as exc:  # noqa: BLE001 — token expiry, API errors, etc. shouldn't crash the sync
            continue

        for item in extracted:
            match = compute_match(
                student_skills=skill_names,
                student_education=bundle["education"],
                student_projects=bundle["projects"],
                student_experience=bundle["experience"],
                analysis=item["analysis"],
            )
            row = {
                "user_id": user.id,
                "provider": provider,
                "message_reference": item["message_reference"],
                "company": item["company"],
                "job_title": item["job_title"],
                "job_url": item["job_url"],
                "deadline": item["deadline"],
                "match_score": match["overall_match"],
                "status": "new",
            }
            insert = get_admin_client().table("email_opportunities").insert(row).execute()
            if insert.data:
                new_opportunities.append(EmailOpportunityOut(**insert.data[0]))

    return new_opportunities


@router.get("/opportunities", response_model=list[EmailOpportunityOut])
def list_opportunities(user=Depends(get_current_user)):
    if settings.demo_mode:
        return [EmailOpportunityOut(**o) for o in demo_email_opportunities]

    result = (
        get_admin_client()
        .table("email_opportunities")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .execute()
    )
    return [EmailOpportunityOut(**row) for row in (result.data or [])]


@router.delete("/disconnect", status_code=status.HTTP_204_NO_CONTENT)
def disconnect(provider: str = Query(pattern="^(google|microsoft)$"), user=Depends(get_current_user)):
    if settings.demo_mode:
        demo_email_connections.discard(provider)
        return
    get_admin_client().table("email_connections").delete().eq("user_id", user.id).eq("provider", provider).execute()
