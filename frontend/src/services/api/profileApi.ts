import { apiFetch } from "@/lib/http";
import type { Profile, ProfileOnboardingInput } from "@/types/auth";

export const profileApi = {
  getMyProfile: () => apiFetch<Profile>("/api/profile"),

  completeOnboarding: (input: ProfileOnboardingInput) =>
    apiFetch<Profile>("/api/profile/onboarding", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateProfile: (input: Partial<ProfileOnboardingInput>) =>
    apiFetch<Profile>("/api/profile", {
      method: "PUT",
      body: JSON.stringify(input),
    }),
};
