import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function ClosingCta() {
  return (
    <section className="bg-ink py-24">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <h2 className="text-balance font-display text-3xl leading-tight text-paper md:text-4xl">
          Stop guessing what a job wants. Ask it.
        </h2>
        <p className="mt-4 text-ink-300">
          Free to start. Your first job analysis takes about ten seconds.
        </p>
        <div className="mt-9 flex justify-center">
          <Link to="/register">
            <Button variant="signal" size="lg">
              Analyze your first job
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
