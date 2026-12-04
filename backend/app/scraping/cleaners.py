import re


def clean_text(text: str) -> str:
    """Collapse whitespace and strip obvious boilerplate noise before it goes to the AI."""
    text = re.sub(r"\r\n?", "\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def looks_like_real_content(text: str, min_length: int = 200) -> bool:
    """
    A crude but effective check for whether extraction actually got the job
    description, versus a near-empty shell (common on client-rendered pages
    we can't execute JS for, or pages that blocked the request).
    """
    return len(text.strip()) >= min_length
