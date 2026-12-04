export interface AuthUser {
  id: string;
  email: string | null;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  leetcode_url: string | null;
  hackerrank_url: string | null;
  career_summary: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileOnboardingInput {
  full_name: string;
  location?: string;
  career_summary?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
}
