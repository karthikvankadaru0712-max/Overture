import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Link2, FileText, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { jobApi } from "@/services/api/jobApi";
import { authApi } from "@/services/api/authApi";
import { ApiError } from "@/lib/http";

type Mode = "url" | "text";

export default function AnalyzeJob() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offerPaste, setOfferPaste] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOfferPaste(false);
    setLoading(true);
    try {
      const job = mode === "url" ? await jobApi.analyzeUrl(url.trim()) : await jobApi.analyzeText(text.trim());
      navigate(`/job/${job.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        // Per the spec: if a URL fails, nudge toward pasting the description instead.
        if (mode === "url" && (err.status === 422 || err.status === 0)) {
          setOfferPaste(true);
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await authApi.signOut();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <Link to="/profile" className="font-display text-xl text-ink">
            Overture
          </Link>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-14">
        <h1 className="font-display text-3xl text-ink">Analyze a job</h1>
        <p className="mt-2 text-ink-500">
          Paste a link, or the description itself. We'll extract what's actually required and compare it with your
          profile.
        </p>

        <div className="mt-8 rounded-lg border border-hairline bg-white p-6 shadow-panel">
          <div className="flex gap-1 rounded-lg bg-ink/5 p-1">
            <button
              type="button"
              onClick={() => setMode("url")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-colors ${
                mode === "url" ? "bg-white text-ink shadow-sm" : "text-ink-500"
              }`}
            >
              <Link2 className="h-4 w-4" /> Job URL
            </button>
            <button
              type="button"
              onClick={() => setMode("text")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-colors ${
                mode === "text" ? "bg-white text-ink shadow-sm" : "text-ink-500"
              }`}
            >
              <FileText className="h-4 w-4" /> Paste description
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "url" ? (
              <Input
                type="url"
                required
                placeholder="https://company.com/careers/software-engineer-intern"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            ) : (
              <Textarea
                required
                rows={10}
                placeholder="Paste the full job or internship description here…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            )}

            {error && (
              <div role="alert" className="rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
                <p>{error}</p>
                {offerPaste && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("text");
                      setError(null);
                      setOfferPaste(false);
                    }}
                    className="mt-1 font-medium underline"
                  >
                    Paste the description instead
                  </button>
                )}
              </div>
            )}

            <Button type="submit" variant="signal" className="w-full" disabled={loading}>
              {loading ? "Analyzing…" : "Analyze this job"}
            </Button>
          </form>
        </div>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-500"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
            Reading the posting and comparing it with your profile…
          </motion.div>
        )}
      </main>
    </div>
  );
}
