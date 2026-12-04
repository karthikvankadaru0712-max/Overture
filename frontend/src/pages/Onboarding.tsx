import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import StepProgress from "@/components/onboarding/StepProgress";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { profileApi } from "@/services/api/profileApi";
import { onboardingSchema, type OnboardingInput } from "@/lib/schemas/onboarding";

const TOTAL_STEPS = 3;

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingInput>({ resolver: zodResolver(onboardingSchema), mode: "onBlur" });

  async function goNext() {
    const fieldsByStep: Record<number, (keyof OnboardingInput)[]> = {
      1: ["full_name", "location"],
      2: ["career_summary"],
      3: ["linkedin_url", "github_url", "portfolio_url"],
    };
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 1));
  }

  async function onSubmit(values: OnboardingInput) {
    setServerError(null);
    try {
      await profileApi.completeOnboarding({
        full_name: values.full_name,
        location: values.location || undefined,
        career_summary: values.career_summary || undefined,
        linkedin_url: values.linkedin_url || undefined,
        github_url: values.github_url || undefined,
        portfolio_url: values.portfolio_url || undefined,
      });
      navigate("/profile");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Couldn't save your profile. Try again.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6 py-16">
      <div className="w-full max-w-md">
        <span className="font-display text-xl text-ink">Overture</span>

        <div className="mt-8 mb-2 flex items-center justify-between">
          <span className="data-label text-ink-300">
            step {step} of {TOTAL_STEPS}
          </span>
        </div>
        <StepProgress step={step} total={TOTAL_STEPS} />

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8" noValidate>
          <div className="rounded-lg border border-hairline bg-white p-6 shadow-panel">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <h1 className="font-display text-xl text-ink">Let's start with the basics.</h1>
                    <p className="mt-1 text-sm text-ink-500">Just your name and where you're based.</p>
                  </div>
                  <FormField label="Full name" htmlFor="full_name" error={errors.full_name?.message}>
                    <Input id="full_name" autoComplete="name" {...register("full_name")} />
                  </FormField>
                  <FormField label="Location" htmlFor="location" error={errors.location?.message} hint="City, country">
                    <Input id="location" placeholder="Bengaluru, India" {...register("location")} />
                  </FormField>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <h1 className="font-display text-xl text-ink">How would you describe yourself?</h1>
                    <p className="mt-1 text-sm text-ink-500">
                      A couple of sentences is enough — this feeds your resume's summary later, and you can always
                      change it.
                    </p>
                  </div>
                  <FormField
                    label="Career summary"
                    htmlFor="career_summary"
                    error={errors.career_summary?.message}
                    hint="Optional — you can skip this and add it later"
                  >
                    <Textarea
                      id="career_summary"
                      rows={5}
                      placeholder="Final-year CS student focused on backend systems, with two internships building APIs in Python and Go…"
                      {...register("career_summary")}
                    />
                  </FormField>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <h1 className="font-display text-xl text-ink">Where can we see your work?</h1>
                    <p className="mt-1 text-sm text-ink-500">All optional — add whichever apply.</p>
                  </div>
                  <FormField label="LinkedIn" htmlFor="linkedin_url" error={errors.linkedin_url?.message}>
                    <Input id="linkedin_url" placeholder="https://linkedin.com/in/you" {...register("linkedin_url")} />
                  </FormField>
                  <FormField label="GitHub" htmlFor="github_url" error={errors.github_url?.message}>
                    <Input id="github_url" placeholder="https://github.com/you" {...register("github_url")} />
                  </FormField>
                  <FormField label="Portfolio" htmlFor="portfolio_url" error={errors.portfolio_url?.message}>
                    <Input id="portfolio_url" placeholder="https://yourdomain.com" {...register("portfolio_url")} />
                  </FormField>
                </motion.div>
              )}
            </AnimatePresence>

            {serverError && (
              <p role="alert" className="mt-4 rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
                {serverError}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between">
              {step > 1 ? (
                <Button type="button" variant="ghost" size="sm" onClick={goBack}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
              ) : (
                <span />
              )}

              {step < TOTAL_STEPS ? (
                <Button type="button" size="sm" onClick={goNext}>
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? "Saving…" : "Finish setup"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
