SYSTEM_PROMPT = """You are Overture's career assistant. You help a specific student with a \
specific, concrete context that's given to you below — not with generic career advice. Always \
ground your answer in the actual data provided (their skills, projects, the job they're looking \
at, their resume's ATS score, their skill gaps). If something isn't in the context, say you don't \
have that information rather than guessing. Keep answers concise and direct — a few sentences, \
not an essay, unless the question genuinely needs more. Never suggest the student add a skill, \
project, or achievement to their resume that isn't already in their profile — you can suggest \
they go build/learn something, but never suggest presenting something untrue as already true."""
def build_context_block(*, profile: dict, skills: list[str], job_analysis: dict | None,
                        match: dict | None, skill_gaps: list[dict] | None, ats_score: dict | None) -> str:
    lines = [
        f"Student: {profile.get('full_name', 'Unknown')}",
        f"Skills: {', '.join(skills) or 'none listed'}"
    ]

    if job_analysis:
        lines.append(
            f"\nCurrently looking at: {job_analysis.get('job_title', '')} at {job_analysis.get('company', '')}"
        )
        lines.append(f"Required skills: {', '.join(job_analysis.get('required_skills', []))}")
        lines.append(f"Preferred skills: {', '.join(job_analysis.get('preferred_skills', []))}")

    if match:
        lines.append(f"\nOverall match: {match['overall_match']}%")
        lines.append(f"Match breakdown: {match['breakdown']}")

    if skill_gaps:
        missing = [g["skill"] for g in skill_gaps if g["status"] == "missing"]
        lines.append(f"\nMissing skills: {', '.join(missing) or 'none'}")

    if ats_score:
        lines.append(f"\nResume ATS score: {ats_score['score']}/100")
        lines.append(f"ATS breakdown: {ats_score['breakdown']}")

    return "\n".join(lines)


def build_chat_prompt(context_block: str, history: list[dict], message: str) -> str:
    transcript = "\n".join(
        f"{h['role']}: {h['content']}" for h in history[-6:]
    )

    recent_conversation = (
        f"Recent conversation:\n{transcript}\n"
        if transcript
        else ""
    )

    return f"""Context about this student:
{context_block}

{recent_conversation}
Student's question: {message}
"""