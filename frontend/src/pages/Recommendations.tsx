import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recommendationApi } from "@/services/api/assistantApi";

export default function Recommendations() {
  const { data: jobs = [], isLoading } = useQuery({ queryKey: ["recommended-jobs"], queryFn: recommendationApi.getRecommended });

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/profile" className="font-display text-xl text-ink">
            Overture
          </Link>
          <Link to="/analyze-job">
            <Button variant="signal" size="sm">
              <Sparkles className="h-4 w-4" /> Analyze a job
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="font-display text-2xl text-ink">Recommended for you</h1>
        <p className="mt-1 text-sm text-ink-500">
          Ranked from the jobs you've analyzed, by how well your current profile matches each one.
        </p>

        <div className="mt-6 space-y-3">
          {isLoading && <p className="text-sm text-ink-300">Loading…</p>}

          {!isLoading && jobs.length === 0 && (
            <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
              <p className="text-sm text-ink-500">Analyze a few jobs first — recommendations rank among those.</p>
              <Link to="/analyze-job" className="mt-3 inline-block text-sm font-medium text-signal-dark hover:underline">
                Analyze a job →
              </Link>
            </div>
          )}

          {jobs.map((j) => (
            <Link
              key={j.job_id}
              to={`/job/${j.job_id}`}
              className="block rounded-lg border border-hairline bg-white p-5 hover:border-ink/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-ink">{j.job_title}</p>
                  <p className="text-sm text-ink-500">{j.company}{j.location ? ` · ${j.location}` : ""}</p>
                </div>
                <span className="font-mono text-lg font-medium text-match">{j.overall_match}%</span>
              </div>

              <div className="mt-3 space-y-1">
                {j.why_it_matches.map((reason, i) => (
                  <p key={i} className="text-sm text-ink-500">✓ {reason}</p>
                ))}
                {j.whats_missing.length > 0 && (
                  <p className="text-sm text-warn">Missing: {j.whats_missing.join(", ")}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
