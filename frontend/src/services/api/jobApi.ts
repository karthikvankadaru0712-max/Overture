import { apiFetch } from "@/lib/http";
import type { JobRecord, MatchBreakdown, SkillGap, LearningPlanStep } from "@/types/job";

export interface JobSummary {
  id: string;
  job_title: string;
  company: string;
  created_at: string;
}

export const jobApi = {
  listMyJobs: () => apiFetch<JobSummary[]>("/api/jobs"),

  analyzeUrl: (url: string) =>
    apiFetch<JobRecord>("/api/jobs/analyze-url", { method: "POST", body: JSON.stringify({ url }) }),

  analyzeText: (text: string) =>
    apiFetch<JobRecord>("/api/jobs/analyze-text", { method: "POST", body: JSON.stringify({ text }) }),

  getJob: (id: string) => apiFetch<JobRecord>(`/api/jobs/${id}`),

  getMatch: (id: string) => apiFetch<MatchBreakdown>(`/api/jobs/${id}/match`),

  getSkillGap: (id: string) => apiFetch<SkillGap[]>(`/api/jobs/${id}/skill-gap`),

  generateLearningPlan: (id: string) =>
    apiFetch<LearningPlanStep[]>(`/api/jobs/${id}/learning-plan`, { method: "POST" }),
};
