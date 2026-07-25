import { z } from "zod";

export const createOnboardingSchema = z.object({
  companyName: z.string().min(2),
  accountId: z.string().min(1),
  apiKey: z.string().min(1),
});

export type CreateOnboardingInput = z.infer<typeof createOnboardingSchema>;
