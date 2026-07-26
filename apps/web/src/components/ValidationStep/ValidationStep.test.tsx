import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { UseMutationResult } from "@tanstack/react-query";

import type { OnboardingSession } from "../../api/types";
import { UNAVAILABLE_STATUS } from "../../shared/constant";

import ValidationStep from "./ValidationStep";

const baseSession: OnboardingSession = {
  id: "session-1",
  companyName: "Acme",
  accountId: "unavailable-test",
  apiKey: "****test",
  step: "VALIDATION",
  validationStatus: UNAVAILABLE_STATUS,
  providerItems: null,
  warnings: null,
  errorReason: "Provider is temporarily unavailable",
  validatedAt: null,
  isLive: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function fakeMutation(
  overrides: Partial<UseMutationResult<OnboardingSession, Error, void>> = {},
) {
  return {
    mutate: vi.fn(),
    isPending: false,
    error: null,
    ...overrides,
  } as unknown as UseMutationResult<OnboardingSession, Error, void>;
}

describe("ValidationStep", () => {
  it("shows the error reason and retries validation on UNAVAILABLE", async () => {
    const user = userEvent.setup();
    const mutation = fakeMutation();

    render(
      <ValidationStep
        session={baseSession}
        mutation={mutation}
        onEditDetails={vi.fn()}
      />,
    );

    expect(
      screen.getByText("Provider is temporarily unavailable"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /retry validation/i }));

    expect(mutation.mutate).toHaveBeenCalledTimes(1);
  });
})
