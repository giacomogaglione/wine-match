ALTER TABLE "wines" ADD COLUMN "body" text;--> statement-breakpoint
ALTER TABLE "wines" ADD COLUMN "sweetness" text;--> statement-breakpoint
ALTER TABLE "wines" ADD COLUMN "aromas" text[] DEFAULT '{}'::text[] NOT NULL;