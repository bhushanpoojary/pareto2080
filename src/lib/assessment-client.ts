import type { ApiErrorBody, AttemptResult, AttemptState, CertificateSummary, StartedAttempt } from "@/domain/assessment/api";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, headers: { "Content-Type": "application/json" }, cache: "no-store" });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", "network", 0);
  }

  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const error = (body as ApiErrorBody | undefined)?.error;
    throw new ApiError(error?.message ?? "Something went wrong. Please try again.", error?.code ?? "unknown", response.status);
  }
  return body as T;
}

/** Typed client for the assessment API. The browser never receives answers before submitting. */
export const assessmentApi = {
  start: (slug: string) => request<StartedAttempt>(`/api/assessments/${encodeURIComponent(slug)}/attempts`, { method: "POST", body: "{}" }),
  get: (attemptId: string) => request<AttemptState>(`/api/attempts/${encodeURIComponent(attemptId)}`),
  submit: (attemptId: string, answers: Record<string, string>) =>
    request<AttemptResult>(`/api/attempts/${encodeURIComponent(attemptId)}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
  issueCertificate: (attemptId: string, learnerName: string) =>
    request<CertificateSummary>(`/api/attempts/${encodeURIComponent(attemptId)}/certificate`, {
      method: "POST",
      body: JSON.stringify({ learnerName }),
    }),
};
