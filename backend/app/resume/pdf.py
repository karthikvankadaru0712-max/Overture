"""
Generates a single-column, ATS-friendly PDF from resume content — standard
headings, no photos, no tables, no skill bars, per the spec's Section 13
rules. Uses reportlab directly rather than a template engine so the output
stays predictably parseable by applicant tracking systems.
"""

import io

from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, ListFlowable, ListItem

_styles = getSampleStyleSheet()

_name_style = ParagraphStyle("Name", parent=_styles["Heading1"], fontSize=18, spaceAfter=2, textColor="#10151C")
_contact_style = ParagraphStyle("Contact", parent=_styles["Normal"], fontSize=9.5, textColor="#4A5561", spaceAfter=12)
_heading_style = ParagraphStyle(
    "SectionHeading", parent=_styles["Heading2"], fontSize=11.5, spaceBefore=14, spaceAfter=6,
    textColor="#10151C", borderPadding=0,
)
_body_style = ParagraphStyle("Body", parent=_styles["Normal"], fontSize=10, leading=14, textColor="#10151C")
_item_title_style = ParagraphStyle("ItemTitle", parent=_styles["Normal"], fontSize=10.5, leading=14, spaceBefore=6, textColor="#10151C")
_item_meta_style = ParagraphStyle("ItemMeta", parent=_styles["Normal"], fontSize=9, textColor="#4A5561", spaceAfter=3)
_bullet_style = ParagraphStyle("Bullet", parent=_styles["Normal"], fontSize=9.5, leading=13, textColor="#10151C")


def _contact_line(content: dict) -> str:
    parts = [content.get("location"), content.get("email"), content.get("phone"),
             content.get("linkedin_url"), content.get("github_url"), content.get("portfolio_url")]
    return " · ".join(p for p in parts if p)


def generate_resume_pdf(content: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=LETTER,
        leftMargin=0.75 * inch, rightMargin=0.75 * inch, topMargin=0.6 * inch, bottomMargin=0.6 * inch,
    )
    story = []

    story.append(Paragraph(content.get("full_name") or "Your Name", _name_style))
    contact = _contact_line(content)
    if contact:
        story.append(Paragraph(contact, _contact_style))

    if content.get("summary"):
        story.append(Paragraph("Summary", _heading_style))
        story.append(Paragraph(content["summary"], _body_style))

    if content.get("skills"):
        story.append(Paragraph("Skills", _heading_style))
        story.append(Paragraph(" · ".join(content["skills"]), _body_style))

    if content.get("experience"):
        story.append(Paragraph("Experience", _heading_style))
        for e in content["experience"]:
            dates = " – ".join(d for d in [e.get("start_date"), e.get("end_date") or "Present"] if d)
            story.append(Paragraph(f"<b>{e['role']}</b>, {e['company']}", _item_title_style))
            if dates:
                story.append(Paragraph(dates, _item_meta_style))
            story.append(
                ListFlowable(
                    [ListItem(Paragraph(b, _bullet_style)) for b in e.get("bullets", [])],
                    bulletType="bullet", start="•", leftIndent=14,
                )
            )

    if content.get("projects"):
        story.append(Paragraph("Projects", _heading_style))
        for p in content["projects"]:
            tech = ", ".join(p.get("technologies") or [])
            title = p["name"] + (f" ({tech})" if tech else "")
            story.append(Paragraph(f"<b>{title}</b>", _item_title_style))
            story.append(
                ListFlowable(
                    [ListItem(Paragraph(b, _bullet_style)) for b in p.get("bullets", [])],
                    bulletType="bullet", start="•", leftIndent=14,
                )
            )

    if content.get("education"):
        story.append(Paragraph("Education", _heading_style))
        for e in content["education"]:
            line = ", ".join(filter(None, [e.get("degree"), e.get("branch"), e["institution"]]))
            meta = []
            if e.get("graduation_year"):
                meta.append(f"Class of {e['graduation_year']}")
            if e.get("cgpa"):
                meta.append(f"CGPA {e['cgpa']}")
            story.append(Paragraph(line, _item_title_style))
            if meta:
                story.append(Paragraph(" · ".join(meta), _item_meta_style))

    if content.get("certifications"):
        story.append(Paragraph("Certifications", _heading_style))
        for c in content["certifications"]:
            line = c["name"] + (f" — {c['issuer']}" if c.get("issuer") else "")
            story.append(Paragraph(line, _body_style))

    story.append(Spacer(1, 4))
    doc.build(story)
    return buffer.getvalue()
