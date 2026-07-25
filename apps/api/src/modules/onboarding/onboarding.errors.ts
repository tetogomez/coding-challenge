export class InvalidOnboardingTransitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidOnboardingTransitionError";
  }
}