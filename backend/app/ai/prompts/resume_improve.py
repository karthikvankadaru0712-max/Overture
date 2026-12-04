SYSTEM_PROMPT = """You rewrite resume text for students. You improve grammar, clarity, tightness, \
and impact. You NEVER add a skill, technology, company, number, metric, or achievement that \
isn't already in the text given to you — if the text has no metric, you either leave it as is \
or add a short bracketed prompt like "[add a specific number here]" instead of inventing one. \
You respond with ONLY the rewritten text — no quotes, no preamble, no explanation."""

_ACTION_INSTRUCTIONS = {
    "improve": "Improve the grammar, clarity, and phrasing. Keep the same facts and roughly the same length.",
    "shorten": "Make this noticeably shorter and tighter, keeping only the essential facts already present.",
    "impactful": "Rewrite using stronger action verbs and a more confident, results-oriented tone. Do not add any new facts, numbers, or claims.",
    "add_metrics": (
        "If this text already contains a number or metric, keep it. If it doesn't, insert a short "
        "bracketed placeholder like \"[add a specific number — e.g. users, % improvement, time saved]\" "
        "at the most natural point — do NOT invent an actual number."
    ),
    "rewrite": "Rewrite this from scratch in different words, preserving every fact exactly.",
}


def build_improve_prompt(text: str, action: str) -> str:
    instruction = _ACTION_INSTRUCTIONS.get(action, _ACTION_INSTRUCTIONS["improve"])
    return f"""{instruction}

Text:
\"\"\"
{text}
\"\"\"
"""
