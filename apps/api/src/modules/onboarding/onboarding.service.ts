import type { onboardingSessions } from "../../database/schema/onboarding.js";

import { callProvider } from "../provider/provider.client.js";
import { ProviderUnavailableError } from "../provider/provider.errors.js";

import * as repository from "./onboarding.repository.js";
import { CreateOnboardingInput } from "./onboarding.schema.js";
import { InvalidOnboardingTransitionError } from "./onboarding.errors.js";

type OnboardingSession = typeof onboardingSessions.$inferSelect;

export const createSession = async (data: CreateOnboardingInput) => {
  return repository.create(data);
};

export const getSession = async (id: string) => {
  return repository.findById(id);
};

export const assertCanSubmitDetails = (session: OnboardingSession) => {
  if (session.isLive) {
    throw new InvalidOnboardingTransitionError(
      "Cannot edit details after the account has gone live.",
    );
  }
};

export const assertCanValidate = (session: OnboardingSession) => {
  if (session.isLive) {
    throw new InvalidOnboardingTransitionError(
      "Cannot re-validate after the account has gone live.",
    );
  }

  if (!session.accountId || !session.apiKey) {
    throw new InvalidOnboardingTransitionError(
      "Details must be submitted before validation can run.",
    );
  }
};

export const submitDetails = async (
  id: string,
  data: CreateOnboardingInput,
) => {
  const session = await repository.findById(id);

  if (!session) {
    return null;
  }

  assertCanSubmitDetails(session);

  return repository.updateDetails(id, data);
};

export const validateSession = async (id: string) => {
  const session = await repository.findById(id);

  if (!session) {
    return null;
  }

  assertCanValidate(session);

  try {
    const result = await callProvider({
      accountId: session.accountId!,
      apiKey: session.apiKey!,
    });

    if (result.status === "invalid") {
      return repository.recordValidationResult(id, {
        validationStatus: "INVALID",
        errorReason: result.reason,
        providerItems: null,
        warnings: null,
        validatedAt: new Date(),
      });
    }

    return repository.recordValidationResult(id, {
      validationStatus: result.status === "valid" ? "VALID" : "PARTIAL",
      providerItems: result.items,
      warnings: "warnings" in result ? result.warnings : null,
      errorReason: null,
      validatedAt: new Date(),
      step: "REVIEW",
    });
  } catch (error) {
    if (error instanceof ProviderUnavailableError) {
      return repository.recordValidationResult(id, {
        validationStatus: "UNAVAILABLE",
        errorReason: error.message,
      });
    }

    throw error;
  }
};

export const goLive = async (id: string) => {
  return repository.goLive(id);
};
