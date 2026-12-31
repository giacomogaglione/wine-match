ALTER TABLE "cellar_entries" ADD COLUMN "bottle_size" text;--> statement-breakpoint
ALTER TABLE "cellar_entries" ADD COLUMN "vintage" integer;--> statement-breakpoint
ALTER TABLE "cellar_entries" ADD COLUMN "purchase_place" text;--> statement-breakpoint
ALTER TABLE "cellar_entries" ADD COLUMN "location" text;--> statement-breakpoint
ALTER TABLE "cellar_entries" ADD COLUMN "tags" text[] DEFAULT '{}'::text[] NOT NULL;