CREATE TABLE "claims" (
	"id" uuid PRIMARY KEY NOT NULL,
	"listing_id" uuid NOT NULL,
	"person_id" uuid NOT NULL,
	"method" text NOT NULL,
	"status" text DEFAULT 'pending_verification' NOT NULL,
	"evidence_path" text,
	"plan" text DEFAULT 'free' NOT NULL,
	"reason" text,
	"verified_at" timestamp with time zone,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "districts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"name" jsonb NOT NULL,
	"osm_id" bigint,
	"geom" geometry(MultiPolygon,4326) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fraud_flags" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"target_type" text NOT NULL,
	"target_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"details" jsonb NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"resolved_by" uuid,
	"resolved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listing_faqs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"listing_id" uuid NOT NULL,
	"question" jsonb NOT NULL,
	"answer" jsonb NOT NULL,
	"sort" smallint DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listing_hours" (
	"id" uuid PRIMARY KEY NOT NULL,
	"listing_id" uuid NOT NULL,
	"weekday" smallint NOT NULL,
	"opens" time NOT NULL,
	"closes" time NOT NULL,
	CONSTRAINT "listing_hours_weekday_ck" CHECK ("listing_hours"."weekday" between 0 and 6)
);
--> statement-breakpoint
CREATE TABLE "listing_owners" (
	"listing_id" uuid NOT NULL,
	"person_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listing_owners_listing_id_person_id_pk" PRIMARY KEY("listing_id","person_id")
);
--> statement-breakpoint
CREATE TABLE "listing_photos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"listing_id" uuid NOT NULL,
	"url" text NOT NULL,
	"alt" jsonb NOT NULL,
	"sort" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listing_profiles" (
	"listing_id" uuid PRIMARY KEY NOT NULL,
	"logo_url" text,
	"long_description" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"socials" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"whatsapp" text,
	"amenities" text[] DEFAULT '{}' NOT NULL,
	"ai_profile" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listing_revisions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"listing_id" uuid NOT NULL,
	"person_id" uuid NOT NULL,
	"changes" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"reason" text,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "listing_stats_daily" (
	"listing_id" uuid NOT NULL,
	"day" date NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"clicks_phone" integer DEFAULT 0 NOT NULL,
	"clicks_website" integer DEFAULT 0 NOT NULL,
	"clicks_whatsapp" integer DEFAULT 0 NOT NULL,
	"clicks_social" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "listing_stats_daily_listing_id_day_pk" PRIMARY KEY("listing_id","day")
);
--> statement-breakpoint
CREATE TABLE "listings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"status" text DEFAULT 'pending_review' NOT NULL,
	"tier" text DEFAULT 'free' NOT NULL,
	"claimed" boolean DEFAULT false NOT NULL,
	"category_id" uuid NOT NULL,
	"neighbourhood_id" uuid,
	"neighbourhood_flag" text,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"location" geometry(Point,4326) NOT NULL,
	"phone" text,
	"website" text,
	"price_level" smallint,
	"paid_until" timestamp with time zone,
	"paid_hidden_at" timestamp with time zone,
	"source" text NOT NULL,
	"source_place_ids" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"last_verified_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	"rejection_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listings_price_level_ck" CHECK ("listings"."price_level" is null or "listings"."price_level" between 1 and 4)
);
--> statement-breakpoint
CREATE TABLE "neighbourhoods" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"district_id" uuid,
	"slug" text NOT NULL,
	"name" jsonb NOT NULL,
	"intro" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"geom" geometry(MultiPolygon,4326) NOT NULL,
	"geom_source" text DEFAULT 'osm' NOT NULL,
	"osm_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_intros" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"category_id" uuid,
	"neighbourhood_id" uuid,
	"intro" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "page_intros_uq" UNIQUE NULLS NOT DISTINCT("city_id","category_id","neighbourhood_id")
);
--> statement-breakpoint
CREATE TABLE "payment_events" (
	"id" uuid PRIMARY KEY NOT NULL,
	"event_key" text NOT NULL,
	"ipn_type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"signature_ok" boolean NOT NULL,
	"processed_at" timestamp with time zone,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_events_event_key_unique" UNIQUE("event_key")
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"listing_id" uuid NOT NULL,
	"person_id" uuid NOT NULL,
	"paypro_order_id" text NOT NULL,
	"paypro_subscription_id" text,
	"amount_kzt" integer NOT NULL,
	"status" text NOT NULL,
	"period_start" timestamp with time zone,
	"period_end" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plan_reminders" (
	"listing_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"period_end" timestamp with time zone NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plan_reminders_listing_id_kind_period_end_pk" PRIMARY KEY("listing_id","kind","period_end")
);
--> statement-breakpoint
CREATE TABLE "seed_candidates" (
	"id" uuid PRIMARY KEY NOT NULL,
	"run_id" uuid NOT NULL,
	"category_key" text NOT NULL,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"phone" text,
	"website" text,
	"google_place_id" text,
	"twogis_id" text,
	"name_similarity" double precision,
	"distance_m" double precision,
	"decision" text NOT NULL,
	"reason" text NOT NULL,
	"excluded" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "seed_runs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"status" text DEFAULT 'dry_run' NOT NULL,
	"categories" text[] NOT NULL,
	"stats" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_by" uuid,
	"approved_by" uuid,
	"approved_at" timestamp with time zone,
	"imported_at" timestamp with time zone,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "video_tags" (
	"id" uuid PRIMARY KEY NOT NULL,
	"video_id" uuid NOT NULL,
	"listing_id" uuid,
	"neighbourhood_id" uuid,
	"start_s" integer,
	CONSTRAINT "video_tags_one_target_ck" CHECK (("video_tags"."listing_id" is null) <> ("video_tags"."neighbourhood_id" is null))
);
--> statement-breakpoint
CREATE TABLE "videos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"youtube_id" text NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"published_at" timestamp with time zone NOT NULL,
	"duration_s" integer NOT NULL,
	"thumbnail_url" text,
	"is_short" boolean DEFAULT false NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	"not_short" boolean DEFAULT false NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vote_tallies" (
	"target_type" text NOT NULL,
	"target_id" uuid NOT NULL,
	"up" integer DEFAULT 0 NOT NULL,
	"down" integer DEFAULT 0 NOT NULL,
	"score" double precision,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vote_tallies_target_type_target_id_pk" PRIMARY KEY("target_type","target_id")
);
--> statement-breakpoint
CREATE TABLE "vote_tallies_monthly" (
	"target_type" text NOT NULL,
	"target_id" uuid NOT NULL,
	"month_key" text NOT NULL,
	"up" integer DEFAULT 0 NOT NULL,
	"down" integer DEFAULT 0 NOT NULL,
	"score" double precision,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vote_tallies_monthly_target_type_target_id_month_key_pk" PRIMARY KEY("target_type","target_id","month_key")
);
--> statement-breakpoint
CREATE TABLE "votes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"voter_id" uuid NOT NULL,
	"listing_id" uuid,
	"neighbourhood_id" uuid,
	"value" smallint NOT NULL,
	"cast_at" timestamp with time zone DEFAULT now() NOT NULL,
	"month_key" text NOT NULL,
	"ip_hash" text,
	"removed_at" timestamp with time zone,
	"removed_reason" text,
	CONSTRAINT "votes_value_ck" CHECK ("votes"."value" in (-1, 1)),
	CONSTRAINT "votes_one_target_ck" CHECK (("votes"."listing_id" is null) <> ("votes"."neighbourhood_id" is null))
);
--> statement-breakpoint
CREATE TABLE "wizard_drafts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_id" uuid NOT NULL,
	"person_id" uuid NOT NULL,
	"step" smallint DEFAULT 1 NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "claims" ADD CONSTRAINT "claims_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "districts" ADD CONSTRAINT "districts_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fraud_flags" ADD CONSTRAINT "fraud_flags_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_faqs" ADD CONSTRAINT "listing_faqs_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_hours" ADD CONSTRAINT "listing_hours_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_owners" ADD CONSTRAINT "listing_owners_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_photos" ADD CONSTRAINT "listing_photos_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_profiles" ADD CONSTRAINT "listing_profiles_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_revisions" ADD CONSTRAINT "listing_revisions_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_stats_daily" ADD CONSTRAINT "listing_stats_daily_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_neighbourhood_id_neighbourhoods_id_fk" FOREIGN KEY ("neighbourhood_id") REFERENCES "public"."neighbourhoods"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "neighbourhoods" ADD CONSTRAINT "neighbourhoods_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "neighbourhoods" ADD CONSTRAINT "neighbourhoods_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_intros" ADD CONSTRAINT "page_intros_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_intros" ADD CONSTRAINT "page_intros_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_intros" ADD CONSTRAINT "page_intros_neighbourhood_id_neighbourhoods_id_fk" FOREIGN KEY ("neighbourhood_id") REFERENCES "public"."neighbourhoods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_reminders" ADD CONSTRAINT "plan_reminders_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seed_candidates" ADD CONSTRAINT "seed_candidates_run_id_seed_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."seed_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seed_runs" ADD CONSTRAINT "seed_runs_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_tags" ADD CONSTRAINT "video_tags_video_id_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_tags" ADD CONSTRAINT "video_tags_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_tags" ADD CONSTRAINT "video_tags_neighbourhood_id_neighbourhoods_id_fk" FOREIGN KEY ("neighbourhood_id") REFERENCES "public"."neighbourhoods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "videos" ADD CONSTRAINT "videos_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_neighbourhood_id_neighbourhoods_id_fk" FOREIGN KEY ("neighbourhood_id") REFERENCES "public"."neighbourhoods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wizard_drafts" ADD CONSTRAINT "wizard_drafts_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "claims_status_idx" ON "claims" USING btree ("status");--> statement-breakpoint
CREATE INDEX "claims_listing_idx" ON "claims" USING btree ("listing_id");--> statement-breakpoint
CREATE UNIQUE INDEX "districts_city_slug_uq" ON "districts" USING btree ("city_id","slug");--> statement-breakpoint
CREATE INDEX "districts_geom_gix" ON "districts" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "fraud_flags_status_idx" ON "fraud_flags" USING btree ("status");--> statement-breakpoint
CREATE INDEX "listing_faqs_listing_idx" ON "listing_faqs" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "listing_hours_listing_idx" ON "listing_hours" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "listing_owners_person_idx" ON "listing_owners" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "listing_photos_listing_idx" ON "listing_photos" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "listing_revisions_status_idx" ON "listing_revisions" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "listings_city_slug_uq" ON "listings" USING btree ("city_id","slug");--> statement-breakpoint
CREATE INDEX "listings_location_gix" ON "listings" USING gist ("location");--> statement-breakpoint
CREATE INDEX "listings_city_category_idx" ON "listings" USING btree ("city_id","category_id","status");--> statement-breakpoint
CREATE INDEX "listings_neighbourhood_idx" ON "listings" USING btree ("neighbourhood_id");--> statement-breakpoint
CREATE INDEX "listings_name_trgm" ON "listings" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "neighbourhoods_city_slug_uq" ON "neighbourhoods" USING btree ("city_id","slug");--> statement-breakpoint
CREATE INDEX "neighbourhoods_geom_gix" ON "neighbourhoods" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "payments_listing_idx" ON "payments" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "payments_order_idx" ON "payments" USING btree ("paypro_order_id");--> statement-breakpoint
CREATE INDEX "seed_candidates_run_idx" ON "seed_candidates" USING btree ("run_id");--> statement-breakpoint
CREATE INDEX "video_tags_video_idx" ON "video_tags" USING btree ("video_id");--> statement-breakpoint
CREATE INDEX "video_tags_listing_idx" ON "video_tags" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "video_tags_neighbourhood_idx" ON "video_tags" USING btree ("neighbourhood_id");--> statement-breakpoint
CREATE UNIQUE INDEX "videos_city_youtube_uq" ON "videos" USING btree ("city_id","youtube_id");--> statement-breakpoint
CREATE UNIQUE INDEX "videos_city_slug_uq" ON "videos" USING btree ("city_id","slug");--> statement-breakpoint
CREATE INDEX "vote_tallies_score_idx" ON "vote_tallies" USING btree ("target_type","score");--> statement-breakpoint
CREATE INDEX "vote_tallies_monthly_idx" ON "vote_tallies_monthly" USING btree ("month_key","target_type");--> statement-breakpoint
CREATE UNIQUE INDEX "votes_voter_listing_uq" ON "votes" USING btree ("voter_id","listing_id") WHERE "votes"."removed_at" is null and "votes"."listing_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "votes_voter_neighbourhood_uq" ON "votes" USING btree ("voter_id","neighbourhood_id") WHERE "votes"."removed_at" is null and "votes"."neighbourhood_id" is not null;--> statement-breakpoint
CREATE INDEX "votes_listing_idx" ON "votes" USING btree ("listing_id","month_key");--> statement-breakpoint
CREATE INDEX "votes_neighbourhood_idx" ON "votes" USING btree ("neighbourhood_id","month_key");--> statement-breakpoint
CREATE INDEX "votes_cast_at_idx" ON "votes" USING btree ("cast_at");