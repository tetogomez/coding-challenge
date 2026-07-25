export class ProviderUnavailableError extends Error {
  constructor(message = "Provider is temporarily unavailable") {
    super(message);
    this.name = "ProviderUnavailableError";
  }
}