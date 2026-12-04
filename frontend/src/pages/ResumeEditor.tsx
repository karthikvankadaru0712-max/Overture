import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import AiActionBar from "@/components/resume/AiActionBar";
import ResumePreview from "@/components/resume/ResumePreview";
import { resumeApi } from "@/services/api/resumeApi";
import type { ResumeContent, ImproveAction, ProjectBlock, ExperienceBlock } from "@/types/resume";

export default function ResumeEditor() {
  const { id } = useParams<{ id: string }>();
  const { data: resume, isLoading } = useQuery({
    queryKey: ["resume", id],
    queryFn: () => resumeApi.getResume(id!),
    enabled: Boolean(id),
  });

  const [content, setContent] = useState<ResumeContent | null>(null);
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [previousValues, setPreviousValues] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resume) {
      setContent(resume.content);
      setAtsScore(resume.ats_score.score);
    }
  }, [resume]);

  async function handleAiAction(key: string, currentText: string, action: ImproveAction, onResult: (text: string) => void) {
    setError(null);
    setBusyKey(key);
    try {
      const { text } = await resumeApi.improveSection(currentText, action);
      setPreviousValues((prev) => ({ ...prev, [key]: currentText }));
      onResult(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't reach the AI service.");
    } finally {
      setBusyKey(null);
    }
  }

  function handleUndo(key: string, onResult: (text: string) => void) {
    const prev = previousValues[key];
    if (prev !== undefined) {
      onResult(prev);
      setPreviousValues((p) => {
        const next = { ...p };
        delete next[key];
        return next;
      });
    }
  }

  function updateBullet(section: "projects" | "experience", itemIndex: number, bulletIndex: number, text: string) {
    setContent((c) => {
      if (!c) return c;
      if (section === "projects") {
        const items: ProjectBlock[] = [...c.projects];
        const bullets = [...items[itemIndex].bullets];
        bullets[bulletIndex] = text;
        items[itemIndex] = { ...items[itemIndex], bullets };
        return { ...c, projects: items };
      }
      const items: ExperienceBlock[] = [...c.experience];
      const bullets = [...items[itemIndex].bullets];
      bullets[bulletIndex] = text;
      items[itemIndex] = { ...items[itemIndex], bullets };
      return { ...c, experience: items };
    });
  }

  function removeSkill(index: number) {
    setContent((c) => (c ? { ...c, skills: c.skills.filter((_, i) => i !== index) } : c));
  }

  async function handleSave() {
    if (!content || !id) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await resumeApi.updateResume(id, content);
      setAtsScore(updated.ats_score.score);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading || !content) {
    return <div className="flex min-h-screen items-center justify-center text-ink-300">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link to="/profile" className="font-display text-lg text-ink">
            Overture
          </Link>
          <div className="flex items-center gap-3">
            {atsScore !== null && (
              <span className="flex items-center gap-1.5 text-sm">
                <span className="data-label text-ink-300">ats score</span>
                <span className="font-mono font-medium text-ink">{atsScore}/100</span>
              </span>
            )}
            <Button size="sm" variant="outline" onClick={() => id && resumeApi.downloadPdf(id)}>
              <FileText className="h-4 w-4" /> PDF
            </Button>
            <Button size="sm" variant="outline" onClick={() => id && resumeApi.downloadDocx(id)}>
              <Download className="h-4 w-4" /> DOCX
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </header>

      {error && (
        <div className="mx-auto mt-4 max-w-6xl px-6">
          <p role="alert" className="rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
            {error}
          </p>
        </div>
      )}
      {saved && (
        <div className="mx-auto mt-4 max-w-6xl px-6">
          <p className="text-sm text-match">Saved.</p>
        </div>
      )}

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-2">
        {/* LEFT: editable content */}
        <div className="space-y-6">
          <section className="rounded-lg border border-hairline bg-white p-5">
            <h2 className="font-display text-base text-ink">Summary</h2>
            <Textarea
              rows={4}
              className="mt-2"
              value={content.summary}
              onChange={(e) => setContent({ ...content, summary: e.target.value })}
            />
            <AiActionBar
              busy={busyKey === "summary"}
              canUndo={"summary" in previousValues}
              onUndo={() => handleUndo("summary", (t) => setContent((c) => (c ? { ...c, summary: t } : c)))}
              onAction={(action) =>
                handleAiAction("summary", content.summary, action, (t) => setContent((c) => (c ? { ...c, summary: t } : c)))
              }
            />
          </section>

          <section className="rounded-lg border border-hairline bg-white p-5">
            <h2 className="font-display text-base text-ink">Skills</h2>
            <p className="mt-0.5 text-xs text-ink-300">Remove any that aren't relevant to this role.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {content.skills.map((s, i) => (
                <span key={s} className="inline-flex items-center gap-1 rounded-full bg-ink/5 px-2.5 py-1 text-xs text-ink">
                  {s}
                  <button onClick={() => removeSkill(i)} aria-label={`Remove ${s}`}>
                    <X className="h-3 w-3 text-ink-300 hover:text-warn" />
                  </button>
                </span>
              ))}
            </div>
          </section>

          {content.experience.map((exp, i) => (
            <section key={i} className="rounded-lg border border-hairline bg-white p-5">
              <h2 className="font-display text-base text-ink">
                {exp.role} · {exp.company}
              </h2>
              <div className="mt-3 space-y-3">
                {exp.bullets.map((bullet, j) => {
                  const key = `experience-${i}-bullet-${j}`;
                  return (
                    <div key={j}>
                      <Textarea
                        rows={2}
                        value={bullet}
                        onChange={(e) => updateBullet("experience", i, j, e.target.value)}
                      />
                      <AiActionBar
                        busy={busyKey === key}
                        canUndo={key in previousValues}
                        onUndo={() => handleUndo(key, (t) => updateBullet("experience", i, j, t))}
                        onAction={(action) =>
                          handleAiAction(key, bullet, action, (t) => updateBullet("experience", i, j, t))
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {content.projects.map((proj, i) => (
            <section key={i} className="rounded-lg border border-hairline bg-white p-5">
              <h2 className="font-display text-base text-ink">{proj.name}</h2>
              <div className="mt-3 space-y-3">
                {proj.bullets.map((bullet, j) => {
                  const key = `project-${i}-bullet-${j}`;
                  return (
                    <div key={j}>
                      <Textarea
                        rows={2}
                        value={bullet}
                        onChange={(e) => updateBullet("projects", i, j, e.target.value)}
                      />
                      <AiActionBar
                        busy={busyKey === key}
                        canUndo={key in previousValues}
                        onUndo={() => handleUndo(key, (t) => updateBullet("projects", i, j, t))}
                        onAction={(action) =>
                          handleAiAction(key, bullet, action, (t) => updateBullet("projects", i, j, t))
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* RIGHT: live preview */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <ResumePreview content={content} />
        </div>
      </main>
    </div>
  );
}
