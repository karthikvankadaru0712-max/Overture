import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

const skills = [
  { name: "java", status: "match" as const },
  { name: "python", status: "match" as const },
  { name: "sql", status: "match" as const },
  { name: "aws", status: "gap" as const },
];

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 * i, duration: 0.45, ease: "easeOut" },
  }),
};

export default function JobAnalysisPanel() {
  return (
    <div className="relative w-full max-w-md">
      <div className="relative overflow-hidden rounded-lg border border-ink/10 bg-white shadow-panel">
        {/* scan line */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 overflow-hidden opacity-[0.06]">
          <div className="h-px w-full animate-scan-line bg-signal" />
        </div>

        {/* header bar */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3">
          <span className="font-mono text-[11px] text-ink-500">job_analysis</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-match animate-pulse" />
            <span className="font-mono text-[11px] text-ink-500">analyzing</span>
          </span>
        </div>

        <div className="space-y-5 px-5 py-5">
          <motion.div variants={rowVariants} initial="hidden" animate="show" custom={0}>
            <p className="font-display text-lg leading-snug text-ink">Software Engineer Intern</p>
            <p className="text-sm text-ink-500">Meridian Systems · Remote, US</p>
          </motion.div>

          <motion.div variants={rowVariants} initial="hidden" animate="show" custom={1} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="data-label">match</span>
              <span className="font-mono text-sm font-medium text-match">92%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "92%" }}
                transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                className="h-full rounded-full bg-match"
              />
            </div>
          </motion.div>

          <motion.div variants={rowVariants} initial="hidden" animate="show" custom={2} className="space-y-2">
            <span className="data-label">skills detected</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {skills.map((s) => (
                <div key={s.name} className="flex items-center gap-1.5">
                  {s.status === "match" ? (
                    <Check className="h-3.5 w-3.5 text-match" strokeWidth={2.5} />
                  ) : (
                    <X className="h-3.5 w-3.5 text-ink-300" strokeWidth={2.5} />
                  )}
                  <span className="font-mono text-[13px] text-ink-700">{s.name}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={rowVariants}
            initial="hidden"
            animate="show"
            custom={3}
            className="flex items-center justify-between rounded border border-hairline bg-paper px-3.5 py-2.5"
          >
            <span className="data-label">ats score</span>
            <span className="font-mono text-sm font-medium text-ink">94/100</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
