import { describe, it, expect } from "vitest";

import { callProvider } from "./provider.client.js";
import { ProviderUnavailableError } from "./provider.errors.js";

describe("callProvider", () => {
  it("returns valid by default", async () => {
    const result = await callProvider({ accountId: "acme-corp", apiKey: "key" });

    expect(result.status).toBe("valid");
  });

  it("returns partial for the partial- prefix", async () => {
    const result = await callProvider({ accountId: "partial-test", apiKey: "key" });

    expect(result.status).toBe("partial");
  });

  it("returns invalid for the invalid- prefix", async () => {
    const result = await callProvider({ accountId: "invalid-test", apiKey: "key" });

    expect(result.status).toBe("invalid");
  });

  it("throws ProviderUnavailableError for the unavailable- prefix", async () => {
    await expect(
      callProvider({ accountId: "unavailable-test", apiKey: "key" }),
    ).rejects.toThrow(ProviderUnavailableError);
  });
});