import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PagePlaceholder({ title, phase }: { title: string; phase: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="data-label uppercase text-ink-300">{phase} — not yet built</span>
      <h1 className="font-display text-3xl text-ink">{title}</h1>
      <p className="max-w-sm text-ink-500">
        This screen is scaffolded in the route map but its logic hasn't been implemented yet.
      </p>
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-signal-dark hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to the landing page
      </Link>
    </div>
  );
}
