"""
The OAuth callback is a plain browser redirect from Google/Microsoft — it
carries no Authorization header, so there's no way to run get_current_user
on it directly. Instead, /connect embeds the authenticated user's id into a
signed `state` value; the callback verifies the signature and expiry to
recover which user started the flow, without trusting the value blindly.
"""

import base64
import hashlib
import hmac
import json
import time

from app.config import settings

_STATE_TTL_SECONDS = 600  # 10 minutes — plenty for a login redirect round trip
_SECRET = (settings.supabase_service_role_key or "overture-dev-secret-change-me").encode()


class InvalidStateError(Exception):
    pass


def make_state(user_id: str) -> str:
    payload = json.dumps({"uid": user_id, "ts": int(time.time())}).encode()
    signature = hmac.new(_SECRET, payload, hashlib.sha256).hexdigest()
    return base64.urlsafe_b64encode(payload).decode() + "." + signature


def verify_state(state: str) -> str:
    try:
        payload_b64, signature = state.split(".", 1)
        payload_raw = base64.urlsafe_b64decode(payload_b64.encode())
    except (ValueError, Exception) as exc:
        raise InvalidStateError("Malformed state.") from exc

    expected_signature = hmac.new(_SECRET, payload_raw, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected_signature):
        raise InvalidStateError("State signature doesn't match.")

    payload = json.loads(payload_raw)
    if time.time() - payload["ts"] > _STATE_TTL_SECONDS:
        raise InvalidStateError("State expired — please try connecting again.")

    return payload["uid"]
