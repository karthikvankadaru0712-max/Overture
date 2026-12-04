import { apiFetch } from "@/lib/http";
import type { ChatMessage, RecommendedJob } from "@/types/assistant";

export const assistantApi = {
  chat: (message: string, history: ChatMessage[], jobId?: string, resumeId?: string) =>
    apiFetch<{ reply: string }>("/api/assistant/chat", {
      method: "POST",
      body: JSON.stringify({ message, history, job_id: jobId, resume_id: resumeId }),
    }),
};

export const recommendationApi = {
  getRecommended: () => apiFetch<RecommendedJob[]>("/api/jobs/recommended"),
};
