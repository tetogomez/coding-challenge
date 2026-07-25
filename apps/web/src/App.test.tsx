import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import type { OnboardingSession } from './api/types'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  )
}

const createdSession: OnboardingSession = {
  id: 'session-1',
  companyName: 'Acme',
  accountId: 'acme-1',
  apiKey: '****1234',
  step: 'DETAILS',
  validationStatus: 'PENDING',
  providerItems: null,
  warnings: null,
  errorReason: null,
  validatedAt: null,
  isLive: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

const detailsSubmittedSession: OnboardingSession = {
  ...createdSession,
  step: 'VALIDATION',
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('App — details submission', () => {
  it('creates a session then immediately submits details, landing on ValidationStep', async () => {
    const user = userEvent.setup()

    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (input, init) => {
        const url = String(input)
        const method = init?.method ?? 'GET'

        if (method === 'POST' && url === '/onboarding/sessions') {
          return jsonResponse(createdSession, 201)
        }
        if (method === 'PUT' && url === '/onboarding/sessions/session-1/details') {
          return jsonResponse(detailsSubmittedSession, 200)
        }
        if (method === 'GET' && url === '/onboarding/sessions/session-1') {
          return jsonResponse(detailsSubmittedSession, 200)
        }

        throw new Error(`Unexpected fetch call: ${method} ${url}`)
      })

    renderApp()

    await user.type(screen.getByLabelText(/company name/i), 'Acme')
    await user.type(screen.getByLabelText(/account id/i), 'acme-1')
    await user.type(screen.getByLabelText(/api key/i), 'secret-key')
    await user.click(screen.getByRole('button', { name: /continue/i }))

    expect(await screen.findByText(/ready to validate/i)).toBeInTheDocument()

    const methodsCalled = fetchMock.mock.calls.map(([, init]) => init?.method ?? 'GET')
    expect(methodsCalled).toContain('POST')
    expect(methodsCalled).toContain('PUT')

    const postCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    const putCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')

    expect(String(postCall?.[0])).toBe('/onboarding/sessions')
    expect(String(putCall?.[0])).toBe('/onboarding/sessions/session-1/details')
  })
})

describe('App — stale session fallback', () => {
  it('clears a 404 session id and falls back to an empty Details form', async () => {
    localStorage.setItem('onboarding.sessionId', 'ghost-session')

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ message: 'Onboarding session not found' }, 404),
    )

    renderApp()

    expect(await screen.findByRole('button', { name: /continue/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/company name/i)).toHaveValue('')
    expect(localStorage.getItem('onboarding.sessionId')).toBeNull()
  })
})