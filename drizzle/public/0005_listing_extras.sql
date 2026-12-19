ALTER TABLE "listings" ADD COLUMN "star_rating" smallint;--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN "best_for" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN "requested_category" text;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_star_rating_ck" CHECK ("listings"."star_rating" is null or "listings"."star_rating" between 1 and 5);