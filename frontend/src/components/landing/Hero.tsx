import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import JobAnalysisPanel from "./JobAnalysisPanel";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-hairline bg-paper">
      {/* faint background grid, kept subtle so text stays legible */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #10151C 1px, transparent 1px), linear-gradient(to bottom, #10151C 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 px-6 py-24 md:py-32 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-signal" />
            <span className="text-xs font-medium text-ink-500">AI career intelligence</span>
          </div>

          <h1 className="text-balance font-display text-4xl leading-[1.08] tracking-tight text-ink md:text-5xl lg:text-[3.4rem]">
            Understand the job, before you write the resume.
          </h1>

          <p className="mt-6 max-w-lg text-balance text-lg leading-relaxed text-ink-500">
            Paste a job or internship link. We read what the company is actually asking for,
            compare it against your profile, and show you exactly what's missing — then build
            the resume for that specific role.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to="/register">
              <Button variant="signal" size="lg">
                Analyze a job
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="outline" size="lg">
                Build my profile
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-sm text-ink-300">No fabricated skills. No invented experience. Ever.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          className="flex justify-center lg:justify-end"
        >
          <JobAnalysisPanel />
        </motion.div>
      </div>
    </section>
  );
}
