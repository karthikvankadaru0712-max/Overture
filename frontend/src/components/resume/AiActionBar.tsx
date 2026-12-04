import { Undo2 } from "lucide-react";
import type { ImproveAction } from "@/types/resume";

const ACTIONS: { key: ImproveAction; label: string }[] = [
  { key: "improve", label: "Improve" },
  { key: "shorten", label: "Shorten" },
  { key: "impactful", label: "Make impactful" },
  { key: "add_metrics", label: "Add metrics" },
  { key: "rewrite", label: "Rewrite" },
];

export default function AiActionBar({
  onAction,
  onUndo,
  canUndo,
  busy,
}: {
  onAction: (action: ImproveAction) => void;
  onUndo: () => void;
  canUndo: boolean;
  busy: boolean;
}) {
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      {ACTIONS.map((a) => (
        <button
          key={a.key}
          type="button"
          disabled={busy}
          onClick={() => onAction(a.key)}
          className="rounded-full border border-ink/10 px-2.5 py-1 text-xs text-ink-500 hover:border-ink/30 hover:text-ink disabled:opacity-50"
        >
          {a.label}
        </button>
      ))}
      {canUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-signal-dark hover:underline"
        >
          <Undo2 className="h-3 w-3" /> Undo
        </button>
      )}
    </div>
  );
}
