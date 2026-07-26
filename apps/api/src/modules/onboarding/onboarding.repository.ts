import { eq } from "drizzle-orm";

import { db } from "../../database/client.js";
import { onboardingSessions } from "../../database/schema/onboarding.js";
import { CreateOnboardingInput } from "./onboarding.schema.js";
import { InvalidOnboardingTransitionError } from "./onboarding.errors.js";

type OnboardingSession = typeof onboardingSessions.$inferSelect;

export const create = async (data: CreateOnboardingInput) => {
  const [session] = await db
    .insert(onboardingSessions)
    .values({
      companyName: data.companyName,
      accountId: data.accountId,
      apiKey: data.apiKey,
    })
    .returning();

  return session;
};

export const findById = async (
  id: string,
): Promise<OnboardingSession | undefined> => {
  const [session] = await db
    .select()
    .from(onboardingSessions)
    .where(eq(onboardingSessions.id, id))
    .limit(1);

  return session;
};

export const updateDetails = async (
  id: string,
  data: CreateOnboardingInput,
) => {
  const [session] = await db
    .update(onboardingSessions)
    .set({
      companyName: data.companyName,
      accountId: data.accountId,
      apiKey: data.apiKey,
      step: "VALIDATION",
      validationStatus: "PENDING",
      providerItems: null,
      warnings: null,
      errorReason: null,
      validatedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(onboardingSessions.id, id))
    .returning();

  return session;
};

export const recordValidationResult = async (
  id: string,
  changes: Partial<{
    step: "DETAILS" | "VALIDATION" | "REVIEW";
    validationStatus:
      | "PENDING"
      | "VALID"
      | "PARTIAL"
      | "INVALID"
      | "UNAVAILABLE";
    providerItems: unknown;
    warnings: unknown;
    errorReason: string | null;
    validatedAt: Date | null;
  }>,
) => {
  const [session] = await db
    .update(onboardingSessions)
    .set({ ...changes, updatedAt: new Date() })
    .where(eq(onboardingSessions.id, id))
    .returning();

  return session;
};

export const goLive = async (id: string) => {
  return db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(onboardingSessions)
      .where(eq(onboardingSessions.id, id))
      .for("update");

    if (!session) {
      return null;
    }

    if (session.isLive) {
      return session;
    }

    if (
      session.validationStatus !== "VALID" &&
      session.validationStatus !== "PARTIAL"
    ) {
      throw new InvalidOnboardingTransitionError(
        "Integration must be validated (valid or partial) before going live.",
      );
    }

    const [updated] = await tx
      .update(onboardingSessions)
      .set({ isLive: true, updatedAt: new Date() })
      .where(eq(onboardingSessions.id, id))
      .returning();

    return updated;
  });
};
