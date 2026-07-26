import type { DetailsFormInput, OnboardingSession } from "./types";

export class ApiError extends Error {
  status: number;
  issues?: unknown;

  constructor(message: string, status: number, issues?: unknown) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(path, {
    ...init,
    headers: init?.body
      ? { "Content-Type": "application/json", ...init?.headers }
      : init?.headers,
  });
  
  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      body?.message ?? "Request failed",
      res.status,
      body?.issues,
    );
  }

  return body as T;
};

export const createSession = (data: DetailsFormInput) =>
  request<OnboardingSession>("/onboarding/sessions", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getSession = (id: string) =>
  request<OnboardingSession>(`/onboarding/sessions/${id}`);

export const submitDetails = (id: string, data: DetailsFormInput) =>
  request<OnboardingSession>(`/onboarding/sessions/${id}/details`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const validateSession = (id: string) =>
  request<OnboardingSession>(`/onboarding/sessions/${id}/validate`, {
    method: "POST",
  });

export const goLive = (id: string) =>
  request<OnboardingSession>(`/onboarding/sessions/${id}/go-live`, {
    method: "POST",
  });
