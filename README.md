# Overture — AI Career Intelligence Platform

Understand the job before you write the resume. This repo is being built phase by phase; this
snapshot covers **Phases 1–16** — the entire student-facing product loop, from landing page
through auth, profile, job analysis, resume generation, recommendations, email intelligence, and
the AI career assistant.

## What's new in Phases 13–16

- **Job recommendations** (`/jobs`, `GET /api/jobs/recommended`): ranks the jobs you've already
  analyzed by current match, each with an explained "why it matches" / "what's missing" —
  never a silent score. There's no live external job-board integration here (the master spec
  doesn't name a concrete data source for that), so this is the honest, fully-working version:
  as you add skills or analyze more jobs, the ranking updates live. One important internal detail
  worth knowing if you extend this: `/api/jobs/recommended` is registered *before*
  `/api/jobs/{job_id}` in `main.py`, because otherwise Starlette would treat the literal word
  "recommended" as a job id and the dynamic route would swallow it first.
- **Email OAuth + opportunity intelligence** (`/email-opportunities`): a complete Gmail/Outlook
  integration — signed-state OAuth2 flow (`backend/app/utils/oauth_state.py`, needed because the
  OAuth callback is a plain browser redirect with no auth header, so it can't use the normal
  `get_current_user` dependency), least-privilege read-only scopes, message fetching
  (`backend/app/services/email_intelligence.py`), and the same AI extraction used for job
  postings applied to candidate emails. **This has not been exercised against a live Gmail/Outlook
  account** — this environment has no network access to test real OAuth credentials — so treat it
  as thoroughly-written-but-unverified until you test it against a real connected inbox with real
  `GOOGLE_CLIENT_ID`/`MICROSOFT_CLIENT_ID` credentials. Demo mode works fully end-to-end with the
  exact sample opportunities from the spec (Google SWE Intern @ 94%, Company X Data Analyst
  Intern @ 71%).
- **AI career assistant** (`/assistant`, `POST /api/assistant/chat`): a chat interface grounded in
  the student's real profile, the job they're currently looking at, and their resume's ATS score.
  Demo mode's fallback isn't a stub — it actually reads the context (match %, missing skills, ATS
  score) and answers from it, so the feature is honestly demonstrable without an AI key.

## Also fixed this round

- **CORS**: the backend now accepts any `http://localhost:<port>` origin, not just `:5173` — Vite
  silently jumping to `:5174` when the default port is taken was previously causing every API call
  to fail with a generic, hard-to-diagnose error.
- A real bug in `frontend/src/lib/http.ts` (an accidentally-deleted function signature from an
  earlier edit) has been fixed and re-verified — every frontend file is now checked with `esbuild`
  directly (the same engine Vite uses internally), not just import-path resolution.

## What's implemented so far (all phases)

- Frontend scaffold, design system, landing page (1–2). Auth + onboarding via Supabase (3–4).
  Full profile database (5). Job analysis, AI extraction, matching, skill gaps (6–9). ATS resume
  engine, editor, PDF/DOCX export (10–12). Job recommendations, email intelligence, AI assistant
  (13–16, above).

Demo mode still applies throughout: with no AI provider, Supabase project, or OAuth credentials
configured, every feature works end-to-end against realistic sample data.

## Supabase project setup (needed for real auth, not just demo mode)

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy the Project URL and the `anon` public key into
   `frontend/.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, and into the root `.env`
   (used by the backend) as `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Also copy the
   `service_role` key into `.env` as `SUPABASE_SERVICE_ROLE_KEY` — **never** put this one in the
   frontend.
3. In **Authentication → Providers**, enable Email and (optionally) Google. For Google, you'll
   need a Google Cloud OAuth client — set its redirect URI to the one Supabase shows on that page.
4. In the **SQL Editor**, run the migrations in order: `0001_profiles.sql`, `0002_profile_details.sql`,
   `0003_jobs.sql`, `0004_resumes.sql`, then `0005_email.sql`.
5. Restart both dev servers so they pick up the new `.env` values.

Until you do this, `AI_PROVIDER`/`SUPABASE_URL` being unset keeps the backend in demo mode, and
the frontend's auth screens will render but real sign-in calls will fail with a clear error
rather than crashing.

## Running locally

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens on `http://localhost:5173`.

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env   # fill in what you have; safe to leave blank for now
uvicorn app.main:app --reload
```

Opens on `http://localhost:8000`. Check `http://localhost:8000/api/health`.

## Using a real AI provider (optional — demo mode works without this)

Set `AI_PROVIDER` in `backend/.env` to `gemini`, `openai`, or `groq`, and fill in the matching key
(`GEMINI_API_KEY`, `OPENAI_API_KEY`, or `GROQ_API_KEY`). Leave it as `mock` (the default) to keep
using the built-in demo analysis with no key at all. Restart uvicorn after changing this.

## Using real email OAuth (optional — demo mode works without this)

To test the real Gmail/Outlook flow rather than the demo simulation:
1. Create a Google Cloud OAuth client (for Gmail) and/or an Azure AD app registration (for
   Outlook). Add redirect URIs `http://localhost:8000/api/email/callback/google` and
   `http://localhost:8000/api/email/callback/microsoft` respectively.
2. Fill in `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` and/or
   `MICROSOFT_CLIENT_ID`/`MICROSOFT_CLIENT_SECRET` in `backend/.env`.
3. Run `0005_email.sql` in Supabase if you haven't already.
4. Restart uvicorn. Clicking "Connect" on `/email-opportunities` now does a real OAuth round trip.

This flow has been written carefully but not run against a live account in development — test it
end-to-end before relying on it.

## Next phases

17–19. Security hardening, tests, production optimization

See the master spec for full detail on each phase.
