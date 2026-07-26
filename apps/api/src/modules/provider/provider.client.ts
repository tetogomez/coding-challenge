import { ProviderUnavailableError } from "./provider.errors.js";
import type {
  ProviderCredentials,
  ProviderResponse,
} from "./provider.types.js";

export const callProvider = async (
  credentials: ProviderCredentials,
): Promise<ProviderResponse> => {
  const { accountId } = credentials;

  if (accountId.startsWith("unavailable-")) {
    throw new ProviderUnavailableError();
  }

  if (accountId.startsWith("invalid-")) {
    return {
      status: "invalid",
      reason: "The provided accountId/apiKey pair was not recognized.",
    };
  }

  if (accountId.startsWith("partial-")) {
    return {
      status: "partial",
      items: [{ id: "item-1", name: "Sample Item" }],
      warnings: ["Item 'item-2' could not be retrieved."],
    };
  }

  return {
    status: "valid",
    items: [
      { id: "item-1", name: "Sample Item" },
      { id: "item-2", name: "Another Item" },
    ],
  };
};
