import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { geometry, id } from "./types";

/**
 * Public (non-personal) data. Never store emails, phones or names here:
 * reference people only by their opaque `pii.people.id` (no cross-schema FK),
 * so the pii schema can move to a Kazakhstan-hosted database on its own.
 */

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

/** Localised text: { "en": "...", "ru": "..." } */
export type LocalisedText = Partial<Record<"en" | "ru" | "kk", string>>;

export const cities = pgTable("cities", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<LocalisedText>().notNull(),
  domain: text("domain").notNull().unique(),
  timezone: text("timezone").notNull(),
  bounds: geometry("bounds", "Polygon").notNull(),
  ...timestamps,
});

export const categories = pgTable("categories", {
  id: id(),
  key: text("key").notNull().unique(),
  schemaType: text("schema_type").notNull(),
  sort: integer("sort").notNull().default(0),
  ...timestamps,
});

/** Runtime on/off per city. Seeded from the city config; admins toggle it. */
export const cityCategories = pgTable(
  "city_categories",
  {
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
    enabled: boolean("enabled").notNull().default(true),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.cityId, t.categoryId] })],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    cityId: uuid("city_id").references(() => cities.id, { onDelete: "set null" }),
    /** pii.people.id of the admin (no FK: separate database later). */
    actorId: uuid("actor_id"),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    before: jsonb("before"),
    after: jsonb("after"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_log_entity_idx").on(t.entityType, t.entityId), index("audit_log_created_idx").on(t.createdAt)],
);

/** Fixed-window rate limit counters. Keys hold hashes, never raw IPs or emails. */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] }), index("rate_limits_window_idx").on(t.windowStart)],
);

