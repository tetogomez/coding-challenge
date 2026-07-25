# B2B Partner Onboarding — Coding Challenge

A resumable, multi-step onboarding wizard: a partner enters their company details, validates credentials against an external Provider, reviews the results, and goes live.

## Stack

- **Backend:** Node.js + TypeScript, **Fastify**, **Drizzle ORM**, **PostgreSQL**. Chosen because it's the strongest stack for showing idiomatic, production-style code within the time box — Fastify keeps the HTTP layer thin, Drizzle gives real SQL migrations without hiding the schema behind an opaque ORM.
- **Frontend:** React + TypeScript (**Vite**), **CSS Modules**, **TanStack Query**. Vite over Next.js because this is a single wizard screen with no routing/SSR needs — a lighter setup is easier to reason about end-to-end. TanStack Query handles the request states (loading/error/retry) the brief explicitly asks the UI to surface, without hand-rolling that bookkeeping.

### Type safety across the stack

No codegen/OpenAPI — for this scope, `apps/web/src/api/types.ts` mirrors the backend's session shape (from `apps/api/src/database/schema/onboarding.ts` + the controller's serialized response) by hand. A conscious tradeoff: sharing a package or generating types would remove the duplication, but adds build/tooling overhead that isn't worth it for one small, stable contract with 5 endpoints.

## Status

The full slice (backend + frontend) is functionally complete:

- ✅ Database schema + migrations for `onboarding_sessions` (Drizzle).
- ✅ Mock Provider (`apps/api/src/modules/provider/`).
- ✅ Full session API: create/resume, submit Details, trigger Validate, go-live (see [API](#api) below).
- ✅ Idempotency on step submission and go-live; go-live is transactional and safe under concurrent calls.
- ✅ Automated tests (unit + integration, see [Running tests](#running-tests)).
- ✅ Frontend wizard: Details → Validate → Review/go-live, resumable via a session id persisted in `localStorage`, surfacing every `validationStatus` with retry (see [Running the frontend](#running-the-frontend)).
- ✅ Frontend automated tests (Vitest + React Testing Library, see [Running tests](#running-tests)).

## Project structure

```
apps/
  api/   Fastify + Drizzle + PostgreSQL backend
  web/   React + Vite frontend
```

## Running the API

Requires Node.js and a running PostgreSQL instance. The database itself is not created automatically — create it once before running migrations:

```bash
createdb code_challenge   # or any name you like

pnpm install

cd apps/api
cp .env.example .env   # set DATABASE_URL to the database you just created, and PORT

pnpm db:migrate         # apply migrations
pnpm dev                # starts the API with hot reload
```

`GET /health` checks the API and DB connection are up.

## Running the frontend

Requires the API running on `http://localhost:3000` (see above) — the frontend has no backend of its own.

```bash
cd apps/web
pnpm dev   # starts Vite on http://localhost:5173
```

The backend has no CORS configured, so the frontend never calls `localhost:3000` directly — `apps/web/vite.config.ts` proxies any `/onboarding/...` request to it, making everything same-origin in the browser. This is a dev-only convenience; a real deployment would need either CORS on the API or a reverse proxy in front of both.

## API

| Method & path | Purpose |
| --- | --- |
| `POST /onboarding/sessions` | Create a new session (starts at the Details step). |
| `GET /onboarding/sessions/:id` | Fetch a session — used to resume the wizard at the right step with prior input intact. |
| `PUT /onboarding/sessions/:id/details` | Submit company + Provider credentials. Resets any prior validation result, since new credentials invalidate it. |
| `POST /onboarding/sessions/:id/validate` | Trigger validation against the Provider using the stored credentials. Safe to retry (e.g. after an `unavailable` result). |
| `POST /onboarding/sessions/:id/go-live` | Finalize onboarding. Transactional and idempotent — calling it again after success just returns the already-live session. |

All responses mask `apiKey` (e.g. `****1234`) — the raw credential is never echoed back to the client after it's stored.

## The mock Provider

The Provider is implemented in-process (no separate server) at
`apps/api/src/modules/provider/provider.client.ts`, behind the same
`callProvider(credentials): Promise<ProviderResponse>` contract a real HTTP
client would expose — so swapping it for a real network call later doesn't
change any calling code.

It's driven by the `accountId` submitted in the Details step. Prefix the
`accountId` with one of the following to force a specific response; anything
else falls through to the happy path:

| `accountId` prefix | Response | Simulates |
| --- | --- | --- |
| `invalid-...` | `{ status: "invalid", reason }` | Bad credentials |
| `partial-...` | `{ status: "partial", items, warnings }` | Some items failed to sync |
| `unavailable-...` | throws `ProviderUnavailableError` | Provider down / timeout / 503 |
| anything else | `{ status: "valid", items }` | Happy path |

Example: submitting `accountId: "unavailable-test"` in the Details step and
triggering validation will simulate a transient Provider outage, so you can
exercise the retry path.

**From the UI:** just type one of the prefixes above into the "Account ID" field on the Details step. Since the wizard persists its session id in `localStorage`, testing another prefix means starting a fresh session — either open an incognito window, or run `localStorage.removeItem('onboarding.sessionId')` in the devtools console and reload.

## Running tests

### Backend

Tests run with [Vitest](https://vitest.dev/): unit tests (Provider mock, service-layer business rules, mocked — no DB needed) plus integration tests that exercise the 5 endpoints end-to-end against PostgreSQL via Fastify's `app.inject()`.

Integration tests reuse the same database as `pnpm dev` (see "Running the API" above) — there's no separate test database. Each test truncates `onboarding_sessions` first, so runs don't interfere with each other, but note that **running the suite wipes out any session you created manually** while poking at the API by hand.

```bash
cd apps/api
pnpm test
```

### Frontend

Also Vitest, paired with React Testing Library and jsdom — no live backend needed, `fetch` is mocked per test. This isn't a parity chase with the backend's suite; it targets the 3 riskiest, easiest-to-silently-break pieces of frontend logic:

- `ValidationStep` renders the Provider's `errorReason` and retries on an `UNAVAILABLE` result.
- Submitting Details for a brand-new session chains `POST` (create) → `PUT` (details) correctly, landing on the Validate step.
- A stale session id in `localStorage` (e.g. after a local DB reset) is cleared automatically, falling back to an empty Details form instead of a broken error state.

```bash
cd apps/web
pnpm test
```
