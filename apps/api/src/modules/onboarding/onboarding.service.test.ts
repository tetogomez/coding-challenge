import { vi, describe, it, expect, beforeEach } from "vitest";

vi.mock("./onboarding.repository.js");
vi.mock("../provider/provider.client.js");

import * as repository from "./onboarding.repository.js";
import { callProvider } from "../provider/provider.client.js";
import { submitDetails, validateSession } from "./onboarding.service.js";
import { InvalidOnboardingTransitionError } from "./onboarding.errors.js";
import { ProviderUnavailableError } from "../provider/provider.errors.js";

import type { onboardingSessions } from "../../database/schema/onboarding.js";

type OnboardingSession = typeof onboardingSessions.$inferSelect;

const buildSession = (
  overrides: Partial<OnboardingSession> = {},
): OnboardingSession => {
  return {
    id: "session-1",
    companyName: "Acme Corp",
    accountId: "acme-corp",
    apiKey: "secret-key",
    step: "VALIDATION",
    validationStatus: "PENDING",
    providerItems: null,
    warnings: null,
    errorReason: null,
    validatedAt: null,
    isLive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("submitDetails", () => {
  it("rejects editing details once the account is live", async () => {
    vi.mocked(repository.findById).mockResolvedValue(
      buildSession({ isLive: true }),
    );

    await expect(
      submitDetails("session-1", {
        companyName: "Acme",
        accountId: "a",
        apiKey: "b",
      }),
    ).rejects.toThrow(InvalidOnboardingTransitionError);

    expect(repository.updateDetails).not.toHaveBeenCalled();
  });

  it("returns null when the session does not exist", async () => {
    vi.mocked(repository.findById).mockResolvedValue(undefined);

    const result = await submitDetails("missing", {
      companyName: "Acme",
      accountId: "a",
      apiKey: "b",
    });

    expect(result).toBeNull();
  });
});

describe("validateSession", () => {
  it("rejects validating without stored credentials", async () => {
    vi.mocked(repository.findById).mockResolvedValue(
      buildSession({ accountId: null, apiKey: null }),
    );

    await expect(validateSession("session-1")).rejects.toThrow(
      InvalidOnboardingTransitionError,
    );
  });

  it("records VALID and advances to REVIEW", async () => {
    vi.mocked(repository.findById).mockResolvedValue(buildSession());
    vi.mocked(callProvider).mockResolvedValue({
      status: "valid",
      items: [{ id: "item-1", name: "Item" }],
    });

    await validateSession("session-1");

    expect(repository.recordValidationResult).toHaveBeenCalledWith(
      "session-1",
      {
        validationStatus: "VALID",
        providerItems: [{ id: "item-1", name: "Item" }],
        warnings: null,
        errorReason: null,
        validatedAt: expect.any(Date),
        step: "REVIEW",
      },
    );
  });

  it("records PARTIAL with warnings and still advances to REVIEW", async () => {
    vi.mocked(repository.findById).mockResolvedValue(buildSession());
    vi.mocked(callProvider).mockResolvedValue({
      status: "partial",
      items: [{ id: "item-1", name: "Item" }],
      warnings: ["item-2 failed"],
    });

    await validateSession("session-1");

    expect(repository.recordValidationResult).toHaveBeenCalledWith(
      "session-1",
      {
        validationStatus: "PARTIAL",
        providerItems: [{ id: "item-1", name: "Item" }],
        warnings: ["item-2 failed"],
        errorReason: null,
        validatedAt: expect.any(Date),
        step: "REVIEW",
      },
    );
  });

  it("records INVALID and does not advance the step", async () => {
    vi.mocked(repository.findById).mockResolvedValue(buildSession());
    vi.mocked(callProvider).mockResolvedValue({
      status: "invalid",
      reason: "Bad credentials",
    });

    await validateSession("session-1");

    expect(repository.recordValidationResult).toHaveBeenCalledWith(
      "session-1",
      {
        validationStatus: "INVALID",
        errorReason: "Bad credentials",
        providerItems: null,
        warnings: null,
        validatedAt: expect.any(Date),
      },
    );
  });

  it("records UNAVAILABLE without touching prior items or step, allowing retry", async () => {
    vi.mocked(repository.findById).mockResolvedValue(buildSession());
    vi.mocked(callProvider).mockRejectedValue(new ProviderUnavailableError());

    await validateSession("session-1");

    expect(repository.recordValidationResult).toHaveBeenCalledWith(
      "session-1",
      {
        validationStatus: "UNAVAILABLE",
        errorReason: expect.any(String),
      },
    );
  });

  it("re-throws unexpected errors instead of masking them as UNAVAILABLE", async () => {
    vi.mocked(repository.findById).mockResolvedValue(buildSession());
    vi.mocked(callProvider).mockRejectedValue(new Error("boom"));

    await expect(validateSession("session-1")).rejects.toThrow("boom");
    expect(repository.recordValidationResult).not.toHaveBeenCalled();
  });
});
