import { index, integer, pgSchema, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { citext, id } from "./types";

/**
 * Personal data (Law of the RK "On Personal Data and Their Protection").
 * Kept in its own schema with its own connection string and migrations so it
 * can be moved to a Kazakhstan-hosted database without touching public data.
 * Store as little as possible.
 */
export const pii = pgSchema("pii");

export const ROLES = ["voter", "owner", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const people = pii.table("people", {
  id: id(),
  email: citext("email").notNull().unique(),
  name: text("name"),
  /** E.164, e.g. +77001234567 */
  phone: text("phone"),
  roles: text("roles").array().$type<Role[]>().notNull().default([]),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  beehiivSubscriberId: text("beehiiv_subscriber_id"),
  beehiivStatus: text("beehiiv_status"),
  beehiivCheckedAt: timestamp("beehiiv_checked_at", { withTimezone: true }),
  bannedAt: timestamp("banned_at", { withTimezone: true }),
  /** Admins only; encrypted with TOTP_ENCRYPTION_KEY. */
  totpSecretEnc: text("totp_secret_enc"),
  /** Salted hash, for fraud checks only. */
  createdIpHash: text("created_ip_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const sessions = pii.table(
  "sessions",
  {
    id: id(),
    /** SHA-256 of the cookie token; the token itself is never stored. */
    tokenHash: text("token_hash").notNull().unique(),
    personId: uuid("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
    /** Admin sessions must pass TOTP before this is set. */
    secondFactorAt: timestamp("second_factor_at", { withTimezone: true }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_person_idx").on(t.personId), index("sessions_expires_idx").on(t.expiresAt)],
);

export const verificationCodes = pii.table(
  "verification_codes",
  {
    id: id(),
    /** Email address or E.164 phone the code was sent to. */
    target: citext("target").notNull(),
    purpose: text("purpose").$type<"voter_signin" | "owner_signin" | "owner_link" | "admin_signin" | "claim" | "listing_verify">().notNull(),
    codeHash: text("code_hash").notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("verification_codes_target_idx").on(t.target, t.purpose)],
);

export const consents = pii.table(
  "consents",
  {
    id: id(),
    personId: uuid("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
    kind: text("kind").$type<"newsletter" | "personal_data">().notNull(),
    /** Version of the consent wording shown, e.g. "2026-12-newsletter-v1". */
    textVersion: text("text_version").notNull(),
    givenAt: timestamp("given_at", { withTimezone: true }).notNull().defaultNow(),
    withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
    ipHash: text("ip_hash"),
  },
  (t) => [index("consents_person_idx").on(t.personId)],
);

/** Contact and "Collaborate with us" form submissions. */
export const contactMessages = pii.table(
  "contact_messages",
  {
    id: id(),
    citySlug: text("city_slug").notNull(),
    kind: text("kind").$type<"contact" | "collaborate" | "claim">().notNull(),
    name: text("name").notNull(),
    email: citext("email").notNull(),
    company: text("company"),
    message: text("message").notNull(),
    handledAt: timestamp("handled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contact_messages_created_idx").on(t.createdAt)],
);
