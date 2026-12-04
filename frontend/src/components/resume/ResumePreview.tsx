import type { ResumeContent } from "@/types/resume";

export default function ResumePreview({ content }: { content: ResumeContent }) {
  const contact = [content.location, content.email, content.phone, content.linkedin_url, content.github_url, content.portfolio_url]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="rounded-lg border border-hairline bg-white p-8 text-[13px] leading-relaxed text-ink shadow-panel">
      <h1 className="font-display text-2xl text-ink">{content.full_name || "Your Name"}</h1>
      {contact && <p className="mt-1 text-xs text-ink-500">{contact}</p>}

      {content.summary && (
        <section className="mt-4">
          <h2 className="border-b border-hairline pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">
            Summary
          </h2>
          <p className="mt-2">{content.summary}</p>
        </section>
      )}

      {content.skills.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-hairline pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">
            Skills
          </h2>
          <p className="mt-2">{content.skills.join(" · ")}</p>
        </section>
      )}

      {content.experience.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-hairline pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">
            Experience
          </h2>
          {content.experience.map((e, i) => (
            <div key={i} className="mt-2">
              <p className="font-medium">
                {e.role}, {e.company}
              </p>
              {(e.start_date || e.end_date) && (
                <p className="text-xs text-ink-300">
                  {e.start_date ?? "—"} – {e.end_date ?? "Present"}
                </p>
              )}
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {e.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {content.projects.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-hairline pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">
            Projects
          </h2>
          {content.projects.map((p, i) => (
            <div key={i} className="mt-2">
              <p className="font-medium">
                {p.name}
                {p.technologies.length > 0 && <span className="font-normal text-ink-500"> ({p.technologies.join(", ")})</span>}
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {p.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {content.education.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-hairline pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">
            Education
          </h2>
          {content.education.map((e, i) => (
            <div key={i} className="mt-2">
              <p>{[e.degree, e.branch, e.institution].filter(Boolean).join(", ")}</p>
              <p className="text-xs text-ink-300">
                {[e.graduation_year ? `Class of ${e.graduation_year}` : null, e.cgpa ? `CGPA ${e.cgpa}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          ))}
        </section>
      )}

      {content.certifications.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-hairline pb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">
            Certifications
          </h2>
          {content.certifications.map((c, i) => (
            <p key={i} className="mt-1">
              {c.name}
              {c.issuer && <span className="text-ink-500"> — {c.issuer}</span>}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
