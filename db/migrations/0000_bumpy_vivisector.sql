CREATE TABLE "countries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "countries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"flag" text,
	"count_regions" integer DEFAULT 0 NOT NULL,
	"count_wines" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "countries_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "producers" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "producers_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"image" text,
	"region" text,
	"region_slug" text,
	"country" text,
	"country_slug" text,
	"country_flag" text,
	"count_wines" integer DEFAULT 0 NOT NULL,
	"subtitle" text,
	"desc" text,
	"foundation_year" text,
	"hectares" text,
	"grapes_own" text,
	"production_yearly" text,
	"enologist" text,
	"address" text,
	CONSTRAINT "producers_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "regions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "regions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"country" text,
	"country_slug" text,
	"country_flag" text,
	"count_wines" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "regions_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "wines" (
	"id" integer PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"type" text,
	"year" text,
	"image" text,
	"classification" text,
	"vine" text,
	"grapes" text,
	"producer" text,
	"producer_slug" text,
	"region" text,
	"region_slug" text,
	"country" text,
	"country_slug" text,
	"country_flag" text,
	"veronelli_score" text,
	"wine_enthusiast_score" text,
	"luca_maroni_score" text,
	"james_suckling_score" text,
	"gambero_rosso_score" text,
	"bibenda_score" text,
	"wine_spectator_score" text,
	"robert_parker_score" text,
	"slowine_score" text,
	"vitae_ais_score" text,
	"desc_short" text,
	"desc_long" text,
	"colour" text,
	"scent" text,
	"taste" text,
	"alcohol" text,
	"bottle_size" text,
	"serving_temp" text,
	"glass" text,
	"aging" text,
	"vinification" text,
	"vineyards" text,
	"note" text,
	CONSTRAINT "wines_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE INDEX "wines_producer_slug_idx" ON "wines" USING btree ("producer_slug");--> statement-breakpoint
CREATE INDEX "wines_region_slug_idx" ON "wines" USING btree ("region_slug");--> statement-breakpoint
CREATE INDEX "wines_country_slug_idx" ON "wines" USING btree ("country_slug");