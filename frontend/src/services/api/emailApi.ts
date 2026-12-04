import { apiFetch } from "@/lib/http";
import type { EmailStatus, EmailOpportunity } from "@/types/email";

export const emailApi = {
  getStatus: () => apiFetch<EmailStatus>("/api/email/status"),

  connect: (provider: "google" | "microsoft") =>
    apiFetch<{ authorize_url: string }>(`/api/email/connect?provider=${provider}`),

  sync: () => apiFetch<EmailOpportunity[]>("/api/email/sync", { method: "POST" }),

  listOpportunities: () => apiFetch<EmailOpportunity[]>("/api/email/opportunities"),

  disconnect: (provider: "google" | "microsoft") =>
    apiFetch<void>(`/api/email/disconnect?provider=${provider}`, { method: "DELETE" }),
};
