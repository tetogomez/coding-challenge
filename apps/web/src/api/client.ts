import type { DetailsFormInput, OnboardingSession } from './types'

export class ApiError extends Error {
  status: number
  issues?: unknown

  constructor(message: string, status: number, issues?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.issues = issues
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json', ...init?.headers } : init?.headers,
  })
  const body = await res.json().catch(() => null)

  if (!res.ok) {
    throw new ApiError(body?.message ?? 'Request failed', res.status, body?.issues)
  }

  return body as T
}

export function createSession(data: DetailsFormInput) {
  return request<OnboardingSession>('/onboarding/sessions', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getSession(id: string) {
  return request<OnboardingSession>(`/onboarding/sessions/${id}`)
}

export function submitDetails(id: string, data: DetailsFormInput) {
  return request<OnboardingSession>(`/onboarding/sessions/${id}/details`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function validateSession(id: string) {
  return request<OnboardingSession>(`/onboarding/sessions/${id}/validate`, {
    method: 'POST',
  })
}

export function goLive(id: string) {
  return request<OnboardingSession>(`/onboarding/sessions/${id}/go-live`, {
    method: 'POST',
  })
}