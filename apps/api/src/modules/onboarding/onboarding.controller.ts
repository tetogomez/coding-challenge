import type { FastifyRequest, FastifyReply } from "fastify";

import type { onboardingSessions } from "../../database/schema/onboarding.js";

import { createOnboardingSchema } from "./onboarding.schema.js";

import {
  createSession,
  getSession,
  submitDetails,
  validateSession,
  goLive,
} from "./onboarding.service.js";

type OnboardingSession = typeof onboardingSessions.$inferSelect;

function serializeSession(session: OnboardingSession) {
  const { apiKey, ...rest } = session;

  return {
    ...rest,
    apiKey: apiKey ? `****${apiKey.slice(-4)}` : null,
  };
}

export async function createOnboarding(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const data = createOnboardingSchema.parse(request.body);

  const session = await createSession(data);

  return reply.code(201).send(serializeSession(session));
}

export async function getOnboardingSession(
  request: FastifyRequest<{
    Params: {
      id: string;
    };
  }>,
  reply: FastifyReply,
) {
  const { id } = request.params;

  const session = await getSession(id);

  if (!session) {
    return reply.code(404).send({
      message: "Onboarding session not found",
    });
  }

  return reply.send(serializeSession(session));
}

export async function submitOnboardingDetails(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const { id } = request.params;
  const data = createOnboardingSchema.parse(request.body);

  const session = await submitDetails(id, data);

  if (!session) {
    return reply.code(404).send({ message: "Onboarding session not found" });
  }

  return reply.send(serializeSession(session));
}

export async function validateOnboardingSession(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const { id } = request.params;

  const session = await validateSession(id);

  if (!session) {
    return reply.code(404).send({ message: "Onboarding session not found" });
  }

  return reply.send(serializeSession(session));
}

export async function goLiveOnboardingSession(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const { id } = request.params;

  const session = await goLive(id);

  if (!session) {
    return reply.code(404).send({ message: "Onboarding session not found" });
  }

  return reply.send(serializeSession(session));
}
