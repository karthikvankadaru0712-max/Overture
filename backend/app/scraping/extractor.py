import httpx
import trafilatura
from bs4 import BeautifulSoup

from app.scraping.cleaners import looks_like_real_content

_USER_AGENT = "Mozilla/5.0 (compatible; OvertureBot/1.0; +https://overture.app/bot)"


class ScrapeBlockedError(Exception):
    """Raised when the page can't be accessed — login wall, bot protection, robots, or a network error."""


async def fetch_job_page_text(url: str) -> str:
    """
    Fetches a publicly available job page and returns its main text content.
    Deliberately does NOT attempt to bypass CAPTCHAs, login walls, or bot
    protection — if the page can't be read plainly, this raises
    ScrapeBlockedError so the caller can fall back to paste/upload, per the
    product spec (Section 8).
    """
    try:
        async with httpx.AsyncClient(
            timeout=15,
            follow_redirects=True,
            headers={"User-Agent": _USER_AGENT},
        ) as client:
            response = await client.get(url)
    except httpx.RequestError as exc:
        raise ScrapeBlockedError("We couldn't reach this page.") from exc

    if response.status_code in (401, 403, 429):
        raise ScrapeBlockedError("This page requires access we don't have (login or bot protection).")
    if response.status_code >= 400:
        raise ScrapeBlockedError(f"The page returned an error (status {response.status_code}).")

    html = response.text

    # trafilatura is purpose-built for exactly this: pulling the readable
    # article/body text out of a page and discarding nav/ads/boilerplate.
    extracted = trafilatura.extract(html, include_comments=False, include_tables=False)

    if not extracted or not looks_like_real_content(extracted):
        # Fallback for pages trafilatura doesn't parse well — a blunter
        # "grab all visible text" pass with BeautifulSoup.
        soup = BeautifulSoup(html, "html.parser")
        for tag in soup(["script", "style", "nav", "footer", "header"]):
            tag.decompose()
        extracted = soup.get_text(separator="\n")

    if not extracted or not looks_like_real_content(extracted):
        raise ScrapeBlockedError(
            "We couldn't find enough content on this page — it may require JavaScript or a login."
        )

    return extracted
