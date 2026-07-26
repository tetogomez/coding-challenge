### BE side

I’m working on a coding challenge for a B2B onboarding platform.

I need to build a REST backend for a resumable 3-step onboarding flow:

1. Details: companyName + provider credentials (accountId, apiKey)
2. Validate integration: call a mock Provider and handle valid, partial, invalid, and unavailable/timeout responses
3. Review & Go Live: review the results and finalize the onboarding

Important requirements:
- Node.js + TypeScript + Fastify
- PostgreSQL
- Drizzle ORM
- Versioned database migrations committed to the repo
- Idempotent and retry-safe API
- State must survive server restarts and allow onboarding to resume
- Go Live must be consistent with no partial state
- Automated tests
- React frontend will come later; focus ONLY on the backend for now

Already completed:
- pnpm monorepo
- apps/api and apps/web
- Fastify + TypeScript
- PostgreSQL
- Drizzle ORM + migrations
- Modular architecture:
  routes → controller → service → repository → database
- onboarding_sessions table
- Enums:
  onboarding_step: DETAILS, VALIDATION, REVIEW
  validation_status: PENDING, VALID, PARTIAL, INVALID, UNAVAILABLE
- POST /onboarding/sessions is working
- GET /onboarding/sessions/:id is working

I want you to guide me as a Senior Backend Engineer.

DO NOT solve everything at once or introduce unnecessary refactors. First explain the architectural/implementation decision, then let me make the change, test it, and continue to the next step.

### FE side

Continue with the frontend for the B2B onboarding coding challenge (Fastify + Drizzle + Postgres backend is done). Stack: Vite + React + TS, CSS Modules, TanStack Query — no router, session via localStorage.

Provide numbered steps — I'll write the code manually (don't edit files unless I ask for small fixes). Build the 3-step wizard (Details → Validate → Review/go-live) against the 5 existing endpoints. Handle the 4 Provider mock states (valid/partial/invalid/unavailable) with retry logic. Fix bugs as they appear (CORS, React lint, Content-Type headers).