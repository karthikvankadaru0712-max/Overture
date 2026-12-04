import { apiFetch } from "@/lib/http";

/**
 * Every profile sub-resource (education, skills, projects, experience,
 * certifications) is a plain list/create/update/delete resource scoped to
 * the caller. One factory builds a typed client for all five instead of
 * hand-writing the same four functions five times.
 */
export function createResourceApi<TOut, TIn>(basePath: string) {
  return {
    list: () => apiFetch<TOut[]>(basePath),
    create: (input: TIn) => apiFetch<TOut>(basePath, { method: "POST", body: JSON.stringify(input) }),
    update: (id: string, input: Partial<TIn>) =>
      apiFetch<TOut>(`${basePath}/${id}`, { method: "PUT", body: JSON.stringify(input) }),
    remove: (id: string) => apiFetch<void>(`${basePath}/${id}`, { method: "DELETE" }),
  };
}
