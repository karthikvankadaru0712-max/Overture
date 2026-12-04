import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Mail, RefreshCw, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { emailApi } from "@/services/api/emailApi";

export default function EmailOpportunities() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const { data: status } = useQuery({ queryKey: ["email-status"], queryFn: emailApi.getStatus });
  const { data: opportunities = [], isLoading } = useQuery({
    queryKey: ["email-opportunities"],
    queryFn: emailApi.listOpportunities,
  });

  const connectMutation = useMutation({
    mutationFn: (provider: "google" | "microsoft") => emailApi.connect(provider),
    onSuccess: ({ authorize_url }) => {
      window.location.href = authorize_url;
    },
    onError: (e: Error) => setError(e.message),
  });

  const syncMutation = useMutation({
    mutationFn: emailApi.sync,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["email-opportunities"] }),
    onError: (e: Error) => setError(e.message),
  });

  const disconnectMutation = useMutation({
    mutationFn: (provider: "google" | "microsoft") => emailApi.disconnect(provider),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["email-status"] }),
  });

  const anyConnected = status?.google_connected || status?.microsoft_connected;

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/profile" className="font-display text-xl text-ink">
            Overture
          </Link>
          {anyConnected && (
            <Button size="sm" onClick={() => syncMutation.mutate()} disabled={syncMutation.isPending}>
              <RefreshCw className="h-4 w-4" /> {syncMutation.isPending ? "Syncing…" : "Sync now"}
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="font-display text-2xl text-ink">Email opportunities</h1>
        <p className="mt-1 text-sm text-ink-500">
          Connect your inbox and we'll surface the internship and job emails buried in it, already matched to your
          profile. We only ever read messages that look like opportunities — nothing else.
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
            {error}
          </p>
        )}

        <section className="mt-6 rounded-lg border border-hairline bg-white p-5">
          <h2 className="text-sm font-medium text-ink">Connections</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <ConnectionRow
              label="Gmail"
              connected={Boolean(status?.google_connected)}
              onConnect={() => connectMutation.mutate("google")}
              onDisconnect={() => disconnectMutation.mutate("google")}
            />
            <ConnectionRow
              label="Outlook"
              connected={Boolean(status?.microsoft_connected)}
              onConnect={() => connectMutation.mutate("microsoft")}
              onDisconnect={() => disconnectMutation.mutate("microsoft")}
            />
          </div>
        </section>

        <div className="mt-6 space-y-3">
          {isLoading && <p className="text-sm text-ink-300">Loading…</p>}

          {!isLoading && anyConnected && opportunities.length === 0 && (
            <p className="text-sm text-ink-500">No opportunities found yet — try "Sync now" above.</p>
          )}

          {!isLoading && !anyConnected && (
            <div className="rounded-lg border border-dashed border-hairline p-8 text-center text-sm text-ink-500">
              Connect Gmail or Outlook above to get started.
            </div>
          )}

          {opportunities.map((o) => (
            <div key={o.id} className="rounded-lg border border-hairline bg-white p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-ink">{o.job_title || "Untitled role"}</p>
                  <p className="text-sm text-ink-500">{o.company}</p>
                </div>
                {o.match_score !== null && (
                  <span className="font-mono text-sm font-medium text-match">{o.match_score}%</span>
                )}
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs text-ink-300">
                {o.deadline && <span>Deadline: {o.deadline}</span>}
                {o.job_url && (
                  <a href={o.job_url} target="_blank" rel="noreferrer" className="text-signal-dark hover:underline">
                    View posting
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function ConnectionRow({
  label,
  connected,
  onConnect,
  onDisconnect,
}: {
  label: string;
  connected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-hairline px-3 py-1.5">
      <Mail className="h-4 w-4 text-ink-300" />
      <span className="text-sm text-ink">{label}</span>
      {connected ? (
        <button onClick={onDisconnect} className="flex items-center gap-1 text-xs text-warn hover:underline">
          <Unplug className="h-3 w-3" /> Disconnect
        </button>
      ) : (
        <button onClick={onConnect} className="text-xs font-medium text-signal-dark hover:underline">
          Connect
        </button>
      )}
    </div>
  );
}
