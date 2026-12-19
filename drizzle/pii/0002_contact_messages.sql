CREATE TABLE "pii"."contact_messages" (
	"id" uuid PRIMARY KEY NOT NULL,
	"city_slug" text NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"email" "citext" NOT NULL,
	"company" text,
	"message" text NOT NULL,
	"handled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "contact_messages_created_idx" ON "pii"."contact_messages" USING btree ("created_at");