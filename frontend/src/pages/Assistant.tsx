import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Send, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { assistantApi } from "@/services/api/assistantApi";
import { jobApi } from "@/services/api/jobApi";
import type { ChatMessage } from "@/types/assistant";

const SUGGESTIONS = ["Am I suitable for this job?", "What should I learn first?", "Why is my ATS score low?", "Which project should I highlight?"];

export default function Assistant() {
  const { data: jobs = [] } = useQuery({ queryKey: ["jobs"], queryFn: jobApi.listMyJobs });
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || sending) return;
    setError(null);
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    try {
      const { reply } = await assistantApi.chat(text, messages, selectedJobId || undefined);
      setMessages([...nextMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The assistant didn't respond. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <Link to="/profile" className="font-display text-xl text-ink">
            Overture
          </Link>
          <Select value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)} className="h-9 w-56 text-sm">
            <option value="">No job selected</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.job_title} — {j.company}
              </option>
            ))}
          </Select>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-8">
        {messages.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <MessageCircle className="h-8 w-8 text-ink-300" />
            <p className="mt-3 text-ink-500">
              Ask about a job you've analyzed, your resume, or what to learn next.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink-500 hover:border-ink/30 hover:text-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-lg px-4 py-2.5 text-sm ${
                  m.role === "user" ? "bg-ink text-paper" : "border border-hairline bg-white text-ink"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {sending && <p className="text-sm text-ink-300">Thinking…</p>}
          <div ref={bottomRef} />
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
            {error}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="mt-4 flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something…"
            className="h-11 flex-1 rounded border border-ink/15 bg-white px-3.5 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
          />
          <Button type="submit" size="default" disabled={sending}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </main>
    </div>
  );
}
