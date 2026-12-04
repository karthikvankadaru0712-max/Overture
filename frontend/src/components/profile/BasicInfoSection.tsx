import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { profileApi } from "@/services/api/profileApi";
import type { ProfileOnboardingInput } from "@/types/auth";

export default function BasicInfoSection() {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const { data: profile, isLoading } = useQuery({ queryKey: ["profile"], queryFn: profileApi.getMyProfile });

  const { register, handleSubmit, reset } = useForm<ProfileOnboardingInput>();

  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name ?? "",
        location: profile.location ?? "",
        career_summary: profile.career_summary ?? "",
        linkedin_url: profile.linkedin_url ?? "",
        github_url: profile.github_url ?? "",
        portfolio_url: profile.portfolio_url ?? "",
      });
    }
  }, [profile, reset]);

  const mutation = useMutation({
    mutationFn: profileApi.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  if (isLoading) {
    return <section className="rounded-lg border border-hairline bg-white p-6 text-sm text-ink-300">Loading…</section>;
  }

  return (
    <section className="rounded-lg border border-hairline bg-white p-6">
      <h2 className="font-display text-lg text-ink">Basic info</h2>
      <p className="mt-0.5 text-sm text-ink-500">The details every resume and job match pulls from.</p>

      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <FormField label="Full name" htmlFor="full_name">
          <Input id="full_name" {...register("full_name")} />
        </FormField>
        <FormField label="Location" htmlFor="location">
          <Input id="location" {...register("location")} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Career summary" htmlFor="career_summary">
            <Textarea id="career_summary" rows={3} {...register("career_summary")} />
          </FormField>
        </div>
        <FormField label="LinkedIn" htmlFor="linkedin_url">
          <Input id="linkedin_url" {...register("linkedin_url")} />
        </FormField>
        <FormField label="GitHub" htmlFor="github_url">
          <Input id="github_url" {...register("github_url")} />
        </FormField>
        <FormField label="Portfolio" htmlFor="portfolio_url">
          <Input id="portfolio_url" {...register("portfolio_url")} />
        </FormField>

        <div className="sm:col-span-2 flex items-center gap-3 pt-1">
          <Button type="submit" size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : "Save changes"}
          </Button>
          {saved && <span className="text-sm text-match">Saved.</span>}
        </div>
      </form>
    </section>
  );
}
