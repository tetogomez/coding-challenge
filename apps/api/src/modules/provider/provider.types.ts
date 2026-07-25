export type ProviderItem = {
  id: string;
  name: string;
};

export type ProviderValidResponse = {
  status: "valid";
  items: ProviderItem[];
};

export type ProviderPartialResponse = {
  status: "partial";
  items: ProviderItem[];
  warnings: string[];
};

export type ProviderInvalidResponse = {
  status: "invalid";
  reason: string;
};

export type ProviderResponse =
  | ProviderValidResponse
  | ProviderPartialResponse
  | ProviderInvalidResponse;

export type ProviderCredentials = {
  accountId: string;
  apiKey: string;
};