import { apiFetch, apiDownload } from "@/lib/http";
import type { Resume, ResumeContent, ImproveAction } from "@/types/resume";

export const resumeApi = {
  listResumes: () => apiFetch<Resume[]>("/api/resume"),

  generate: (jobId: string, title?: string) =>
    apiFetch<Resume>("/api/resume/generate", { method: "POST", body: JSON.stringify({ job_id: jobId, title }) }),

  getResume: (id: string) => apiFetch<Resume>(`/api/resume/${id}`),

  updateResume: (id: string, content: ResumeContent, title?: string) =>
    apiFetch<Resume>(`/api/resume/${id}`, { method: "PUT", body: JSON.stringify({ content, title }) }),

  improveSection: (text: string, action: ImproveAction) =>
    apiFetch<{ text: string }>("/api/resume/improve-section", { method: "POST", body: JSON.stringify({ text, action }) }),

  improveBullet: (text: string, action: ImproveAction) =>
    apiFetch<{ text: string }>("/api/resume/improve-bullet", { method: "POST", body: JSON.stringify({ text, action }) }),

  downloadPdf: (id: string) => apiDownload(`/api/resume/${id}/pdf`, "resume.pdf"),
  downloadDocx: (id: string) => apiDownload(`/api/resume/${id}/docx`, "resume.docx"),
};
