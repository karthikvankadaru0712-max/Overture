"""
Same content, same rules as pdf.py, produced as a .docx via python-docx for
students who need a Word file specifically (some application portals still
require one).
"""

import io

from docx import Document
from docx.shared import Pt


def _contact_line(content: dict) -> str:
    parts = [content.get("location"), content.get("email"), content.get("phone"),
             content.get("linkedin_url"), content.get("github_url"), content.get("portfolio_url")]
    return " · ".join(p for p in parts if p)


def generate_resume_docx(content: dict) -> bytes:
    doc = Document()

    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10.5)

    name = doc.add_paragraph()
    run = name.add_run(content.get("full_name") or "Your Name")
    run.bold = True
    run.font.size = Pt(18)

    contact = _contact_line(content)
    if contact:
        p = doc.add_paragraph(contact)
        p.runs[0].font.size = Pt(9.5)

    def heading(text: str):
        h = doc.add_heading(text, level=2)
        h.paragraph_format.space_before = Pt(12)
        h.paragraph_format.space_after = Pt(4)

    if content.get("summary"):
        heading("Summary")
        doc.add_paragraph(content["summary"])

    if content.get("skills"):
        heading("Skills")
        doc.add_paragraph(" · ".join(content["skills"]))

    if content.get("experience"):
        heading("Experience")
        for e in content["experience"]:
            dates = " – ".join(d for d in [e.get("start_date"), e.get("end_date") or "Present"] if d)
            p = doc.add_paragraph()
            p.add_run(f"{e['role']}, {e['company']}").bold = True
            if dates:
                meta = doc.add_paragraph(dates)
                meta.runs[0].font.size = Pt(9)
            for b in e.get("bullets", []):
                doc.add_paragraph(b, style="List Bullet")

    if content.get("projects"):
        heading("Projects")
        for pr in content["projects"]:
            tech = ", ".join(pr.get("technologies") or [])
            title = pr["name"] + (f" ({tech})" if tech else "")
            p = doc.add_paragraph()
            p.add_run(title).bold = True
            for b in pr.get("bullets", []):
                doc.add_paragraph(b, style="List Bullet")

    if content.get("education"):
        heading("Education")
        for e in content["education"]:
            line = ", ".join(filter(None, [e.get("degree"), e.get("branch"), e["institution"]]))
            doc.add_paragraph(line)
            meta = []
            if e.get("graduation_year"):
                meta.append(f"Class of {e['graduation_year']}")
            if e.get("cgpa"):
                meta.append(f"CGPA {e['cgpa']}")
            if meta:
                m = doc.add_paragraph(" · ".join(meta))
                m.runs[0].font.size = Pt(9)

    if content.get("certifications"):
        heading("Certifications")
        for c in content["certifications"]:
            line = c["name"] + (f" — {c['issuer']}" if c.get("issuer") else "")
            doc.add_paragraph(line)

    buffer = io.BytesIO()
    doc.save(buffer)
    return buffer.getvalue()
