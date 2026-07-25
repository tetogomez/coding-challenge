CREATE TYPE "public"."onboarding_step" AS ENUM('DETAILS', 'VALIDATION', 'REVIEW');--> statement-breakpoint
CREATE TYPE "public"."validation_status" AS ENUM('PENDING', 'VALID', 'PARTIAL', 'INVALID', 'UNAVAILABLE');--> statement-breakpoint
CREATE TABLE "onboarding_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_name" varchar(255),
	"account_id" varchar(255),
	"api_key" varchar(255),
	"step" "onboarding_step" DEFAULT 'DETAILS' NOT NULL,
	"validation_status" "validation_status" DEFAULT 'PENDING' NOT NULL,
	"provider_items" jsonb,
	"warnings" jsonb,
	"error_reason" text,
	"validated_at" timestamp with time zone,
	"is_live" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
