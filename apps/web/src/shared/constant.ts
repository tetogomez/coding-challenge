import type { OnboardingStep } from "../api/types";

export const PARTIAL_STATUS = "PARTIAL" as const;
export const PENDING_STATUS = "PENDING" as const;
export const INVALID_STATUS = "INVALID" as const;
export const UNAVAILABLE_STATUS = "UNAVAILABLE" as const;

export const STEPS: { key: OnboardingStep; label: string }[] = [
  { key: "DETAILS", label: "Details" },
  { key: "VALIDATION", label: "Validate" },
  { key: "REVIEW", label: "Review" },
];

export const SESSION_ID_KEY = "onboarding.sessionId" as const;