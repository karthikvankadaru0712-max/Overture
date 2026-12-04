import { z } from "zod";

export const onboardingSchema = z.object({
  full_name: z.string().min(2, "Enter your full name"),
  location: z.string().optional(),
  career_summary: z
    .string()
    .max(400, "Keep it under 400 characters — you can expand this later")
    .optional(),
  linkedin_url: z.string().url("Enter a full URL, e.g. https://linkedin.com/in/you").optional().or(z.literal("")),
  github_url: z.string().url("Enter a full URL, e.g. https://github.com/you").optional().or(z.literal("")),
  portfolio_url: z.string().url("Enter a full URL").optional().or(z.literal("")),
});
export type OnboardingInput = z.infer<typeof onboardingSchema>;
