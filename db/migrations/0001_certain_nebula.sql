CREATE TABLE "pairings" (
	"id" integer PRIMARY KEY NOT NULL,
	"food_1" text,
	"food_2" text,
	"food_3" text,
	"food_4" text,
	"food_5" text
);
--> statement-breakpoint
ALTER TABLE "producers" ADD COLUMN "main_wines" text;--> statement-breakpoint
ALTER TABLE "wines" ADD COLUMN "production_philosophy" text;--> statement-breakpoint
ALTER TABLE "wines" ADD COLUMN "pairing_id" integer;