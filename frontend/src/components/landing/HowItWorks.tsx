const steps = [
  { field: "input", value: "paste job url" },
  { field: "read", value: "extract requirements" },
  { field: "compare", value: "match vs. your profile" },
  { field: "gap", value: "3 skills missing" },
  { field: "output", value: "ats resume, 94/100" },
];

export default function HowItWorks() {
  return (
    <section className="border-b border-hairline bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl leading-tight text-ink md:text-4xl">
            One link in. One tailored application out.
          </h2>
          <p className="mt-4 text-ink-500">
            Every other resume tool starts with a blank template. Overture starts with the job.
          </p>
        </div>

        <div className="mt-14 overflow-x-auto">
          <div className="flex min-w-[720px] items-stretch gap-0">
            {steps.map((step, i) => (
              <div key={step.field} className="flex flex-1 items-stretch">
                <div className="flex-1 rounded border border-hairline bg-paper px-5 py-5">
                  <span className="data-label text-ink-300">{step.field}</span>
                  <p className="mt-2 text-[15px] font-medium text-ink">{step.value}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="flex w-10 flex-shrink-0 items-center justify-center">
                    <span className="font-mono text-ink-300">→</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
