SYSTEM_PROMPT = """You are a precise information-extraction engine for job and internship \
postings. You read raw job posting text and extract only what is explicitly stated. You \
never infer, guess, or add anything not present in the text. You always respond with a \
single valid JSON object and nothing else — no markdown fences, no commentary."""


def build_job_analysis_prompt(raw_text: str) -> str:
    # Truncated defensively — most postings are well under this, and it caps
    # token spend on anything unusually long that slipped past cleaning.
    trimmed = raw_text[:12000]

    return f"""Extract structured information from this job/internship posting. Return ONLY a \
JSON object with exactly these keys:

{{
  "job_title": string,
  "company": string,
  "location": string,
  "employment_type": string (e.g. "Internship", "Full-time", "Part-time", or "" if unclear),
  "required_skills": string[] (technologies/skills explicitly required),
  "preferred_skills": string[] (technologies/skills listed as nice-to-have/preferred/bonus),
  "responsibilities": string[] (what the role actually involves day-to-day),
  "education_requirements": string[] (degree/branch/year requirements, if any),
  "experience_requirements": string[] (years/type of experience required, if any),
  "certifications": string[] (any certifications mentioned),
  "soft_skills": string[] (communication, teamwork, etc. if explicitly mentioned),
  "keywords": string[] (other notable terms an ATS would scan for)
}}

Rules:
- If a field isn't present in the posting, return an empty array or empty string for it — never invent content.
- Keep each list item short (a skill name, not a sentence).
- Do not wrap the JSON in markdown code fences.

Job posting text:
\"\"\"
{trimmed}
\"\"\"
"""
