import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resumeApi } from "@/services/api/resumeApi";

export default function Resumes() {
  const { data: resumes = [], isLoading } = useQuery({ queryKey: ["resumes"], queryFn: resumeApi.listResumes });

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
        <h1 className="font-display text-2xl text-ink">Your resumes</h1>
        <p className="mt-1 text-sm text-ink-500">One tailored version per opportunity — never a single generic resume.</p>

        <div className="mt-6 space-y-3">
          {isLoading && <p className="text-sm text-ink-300">Loading…</p>}

          {!isLoading && resumes.length === 0 && (
            <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
              <p className="text-sm text-ink-500">No resumes yet — analyze a job first, then generate one for it.</p>
              <Link to="/analyze-job" className="mt-3 inline-block text-sm font-medium text-signal-dark hover:underline">
                Analyze a job →
              </Link>
            </div>
          )}

          {resumes.map((r) => (
            <Link
              key={r.id}
              to={`/resume/${r.id}`}
              className="flex items-center justify-between rounded-lg border border-hairline bg-white p-4 hover:border-ink/20"
            >
              <div>
                <p className="font-medium text-ink">{r.title}</p>
                <p className="text-sm text-ink-500">Version {r.version} · Updated {new Date(r.updated_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-medium text-ink">{r.ats_score.score}/100</span>
                <ArrowRight className="h-4 w-4 text-ink-300" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
