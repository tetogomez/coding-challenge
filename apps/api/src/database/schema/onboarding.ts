import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  jsonb,
  text,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";

export const onboardingStepEnum = pgEnum("onboarding_step", [
  "DETAILS",
  "VALIDATION",
  "REVIEW",
]);

export const validationStatusEnum = pgEnum("validation_status", [
  "PENDING",
  "VALID",
  "PARTIAL",
  "INVALID",
  "UNAVAILABLE",
]);

export const onboardingSessions = pgTable("onboarding_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),

  companyName: varchar("company_name", {
    length: 255,
  }),

  accountId: varchar("account_id", {
    length: 255,
  }),

  apiKey: varchar("api_key", {
    length: 255,
  }),

  step: onboardingStepEnum("step")
    .notNull()
    .default("DETAILS"),

  validationStatus: validationStatusEnum("validation_status")
    .notNull()
    .default("PENDING"),

  providerItems: jsonb("provider_items"),

  warnings: jsonb("warnings"),

  errorReason: text("error_reason"),

  validatedAt: timestamp("validated_at", {
    withTimezone: true,
  }),

  isLive: boolean("is_live")
    .notNull()
    .default(false),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
});