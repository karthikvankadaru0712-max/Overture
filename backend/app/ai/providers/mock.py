import json

from app.ai.providers.base import AIProvider

_DEMO_ANALYSIS = {
    "job_title": "Software Engineer Intern",
    "company": "Meridian Systems",
    "location": "Remote, US",
    "employment_type": "Internship",
    "required_skills": ["Java", "Python", "SQL", "Git"],
    "preferred_skills": ["AWS", "Docker", "REST APIs"],
    "responsibilities": [
        "Build and maintain backend services",
        "Write and review unit tests",
        "Collaborate with product and design on new features",
    ],
    "education_requirements": ["Pursuing a Bachelor's in Computer Science or related field"],
    "experience_requirements": ["No prior professional experience required"],
    "certifications": [],
    "soft_skills": ["Communication", "Teamwork"],
    "keywords": ["backend", "API", "agile", "internship", "software engineering"],
}


class MockProvider(AIProvider):
    """
    Returns a fixed, realistic job analysis regardless of input. This keeps
    the full analyze → match → skill-gap pipeline demonstrable end-to-end
    with zero external API keys configured, per the spec's Demo Mode
    requirement (Section 28). Plain-text (non-JSON) calls — used for resume
    rewrite actions — are handled separately in ai_service.py rather than
    here, since a believable "improved" sentence needs the actual input text.
    """

    async def complete(self, system_prompt: str, user_prompt: str, json_mode: bool = True) -> str:
        return json.dumps(_DEMO_ANALYSIS)
