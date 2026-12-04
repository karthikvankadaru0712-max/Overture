import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Check, X, ArrowLeft, FileText } from "lucide-react";
import { jobApi } from "@/services/api/jobApi";
import { resumeApi } from "@/services/api/resumeApi";
import { Button } from "@/components/ui/button";

const BREAKDOWN_LABELS: Record<string, string> = {
  skills_match: "Skills",
  project_match: "Projects",
  education_match: "Education",
  experience_match: "Experience",
  keyword_match: "Keywords",
  role_alignment: "Role alignment",
};

const IMPORTANCE_LABEL: Record<string, string> = {
  critical: "Critical",
  important: "Important",
  useful: "Useful",
};

function ScoreBar({ label, value }: { label: string; value: number }) {
  const color = value >= 75 ? "bg-match" : value >= 50 ? "bg-signal" : "bg-warn";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink-500">{label}</span>
        <span className="font-mono text-sm font-medium text-ink">{value}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/5">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [planGenerated, setPlanGenerated] = useState(false);

  const { data: job, isLoading, error } = useQuery({
    queryKey: ["job", id],
    queryFn: () => jobApi.getJob(id!),
    enabled: Boolean(id),
  });

  const planMutation = useMutation({
    mutationFn: () => jobApi.generateLearningPlan(id!),
    onSuccess: () => setPlanGenerated(true),
  });

  const resumeMutation = useMutation({
    mutationFn: () => resumeApi.generate(id!),
    onSuccess: (resume) => navigate(`/resume/${resume.id}`),
  });

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-ink-300">Loading…</div>;
  }

  if (error || !job) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-center">
        <p className="text-ink-500">Couldn't load this job.</p>
        <Link to="/analyze-job" className="text-sm font-medium text-signal-dark hover:underline">
          Analyze a job
        </Link>
      </div>
    );
  }

  const criticalGaps = job.skill_gaps.filter((g) => g.status === "missing");

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/profile" className="font-display text-xl text-ink">
            Overture
          </Link>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => resumeMutation.mutate()} disabled={resumeMutation.isPending}>
              <FileText className="h-4 w-4" /> {resumeMutation.isPending ? "Building…" : "Generate resume"}
            </Button>
            <Link to="/analyze-job">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" /> Analyze another
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-6 py-10">
        <div>
          <p className="data-label text-ink-300">{job.employment_type || "Role"}</p>
          <h1 className="mt-1 font-display text-3xl text-ink">{job.job_title || "Untitled role"}</h1>
          <p className="mt-1 text-ink-500">
            {[job.company, job.location].filter(Boolean).join(" · ") || "Details not specified in posting"}
          </p>
        </div>

        {/* Overall match + breakdown */}
        <section className="rounded-lg border border-hairline bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-ink">Match</h2>
            <span className="font-mono text-2xl font-medium text-match">{job.match.overall_match}%</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Object.entries(job.match.breakdown).map(([key, value]) => (
              <ScoreBar key={key} label={BREAKDOWN_LABELS[key] ?? key} value={value} />
            ))}
          </div>
        </section>

        {/* Required / preferred skills */}
        <section className="rounded-lg border border-hairline bg-white p-6">
          <h2 className="font-display text-lg text-ink">Skills this role asks for</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {job.analysis.required_skills.map((s) => {
              const have = job.match.matched_required_skills.includes(s);
              return (
                <span
                  key={s}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                    have ? "border-match/30 bg-match/10 text-match" : "border-ink/10 bg-ink/5 text-ink-500"
                  }`}
                >
                  {have ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                  {s}
                </span>
              );
            })}
            {job.analysis.preferred_skills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-ink/15 px-2.5 py-1 text-xs text-ink-300"
              >
                {s} · preferred
              </span>
            ))}
          </div>
        </section>

        {/* Skill gaps */}
        <section className="rounded-lg border border-hairline bg-white p-6">
          <h2 className="font-display text-lg text-ink">Skill gaps</h2>
          <p className="mt-0.5 text-sm text-ink-500">Prioritized — not everything here is worth learning first.</p>

          <div className="mt-4 space-y-3">
            {criticalGaps.length === 0 && (
              <p className="text-sm text-match">You cover every skill this posting asks for.</p>
            )}
            {criticalGaps.map((gap) => (
              <div key={gap.skill} className="rounded border border-hairline p-4">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink">{gap.skill}</span>
                  <span className="rounded-full bg-ink/5 px-2 py-0.5 text-xs text-ink-500">
                    {IMPORTANCE_LABEL[gap.importance]}
                  </span>
                </div>
                {gap.recommendation && <p className="mt-1.5 text-sm text-ink-500">{gap.recommendation}</p>}
              </div>
            ))}
          </div>

          {criticalGaps.length > 0 && (
            <div className="mt-5 border-t border-hairline pt-5">
              {!planGenerated ? (
                <Button size="sm" onClick={() => planMutation.mutate()} disabled={planMutation.isPending}>
                  {planMutation.isPending ? "Building plan…" : "Build a learning plan"}
                </Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-ink">Your plan:</p>
                  {planMutation.data?.map((step) => (
                    <div key={step.day} className="flex gap-3 text-sm">
                      <span className="data-label w-12 shrink-0 text-ink-300">day {step.day}</span>
                      <span className="text-ink-700">{step.focus}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Responsibilities */}
        {job.analysis.responsibilities.length > 0 && (
          <section className="rounded-lg border border-hairline bg-white p-6">
            <h2 className="font-display text-lg text-ink">What the role involves</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-ink-500">
              {job.analysis.responsibilities.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-ink-300">—</span>
                  {r}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
