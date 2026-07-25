import type { FastifyInstance } from "fastify";

import {
  createOnboarding,
  getOnboardingSession,
  submitOnboardingDetails,
  validateOnboardingSession,
  goLiveOnboardingSession,
} from "./onboarding.controller.js";

export default async function onboardingRoutes(app: FastifyInstance) {
  app.post("/onboarding/sessions", createOnboarding);

  app.get("/onboarding/sessions/:id", getOnboardingSession);

  app.put("/onboarding/sessions/:id/details", submitOnboardingDetails);

  app.post("/onboarding/sessions/:id/validate", validateOnboardingSession);

  app.post("/onboarding/sessions/:id/go-live", goLiveOnboardingSession);
}
