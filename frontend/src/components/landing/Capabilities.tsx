import { FileSearch, ShieldCheck, TrendingUp, Compass, Mail, MessageCircle } from "lucide-react";

const capabilities = [
  {
    icon: FileSearch,
    title: "Job intelligence",
    body: "Structured extraction of required skills, responsibilities, and qualifications from any job page, pasted text, or uploaded description.",
  },
  {
    icon: ShieldCheck,
    title: "ATS resume engine",
    body: "A resume built only from what's true in your profile — reordered and rewritten for the role, never fabricated.",
  },
  {
    icon: TrendingUp,
    title: "Skill gap analysis",
    body: "Not a wall of missing keywords. A prioritized list of what actually matters, and what to do about each one.",
  },
  {
    icon: Compass,
    title: "Smart job matching",
    body: "Recommendations explain themselves — why a role fits your profile, and what would make it fit better.",
  },
  {
    icon: Mail,
    title: "Email opportunity intelligence",
    body: "Connect your inbox and let it surface the internship and job emails buried in it, already matched to your profile.",
  },
  {
    icon: MessageCircle,
    title: "Career assistant",
    body: "Ask it which project to lead with, why your ATS score dropped, or which of your saved jobs to apply to first.",
  },
];

export default function Capabilities() {
  return (
    <section className="bg-paper py-24">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="max-w-xl font-display text-3xl leading-tight text-ink md:text-4xl">
          Six systems, one workflow.
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-hairline bg-hairline md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-white p-7">
              <Icon className="h-5 w-5 text-signal-dark" strokeWidth={1.75} />
              <h3 className="mt-4 text-[15px] font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
