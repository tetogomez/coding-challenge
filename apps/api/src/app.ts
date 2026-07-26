import fastify from "fastify";
import { ZodError } from "zod";

import databasePlugin from "./plugins/database.js";
import onboardingRoutes from "./modules/onboarding/onboarding.routes.js";
import { InvalidOnboardingTransitionError } from "./modules/onboarding/onboarding.errors.js";

export const buildApp = () => {
  const app = fastify({
    logger: true,
  });

  app.register(databasePlugin);
  app.register(onboardingRoutes);

  app.get("/health", async (request) => {
    const result = await request.server.db.execute("SELECT 1");

    return {
      status: "ok",
      database: result,
    };
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      return reply
        .code(400)
        .send({ message: "Invalid request body", issues: error.issues });
    }

    if (error instanceof InvalidOnboardingTransitionError) {
      return reply.code(409).send({ message: error.message });
    }

    request.log.error(error);
    return reply.code(500).send({ message: "Internal server error" });
  });

  return app;
};
