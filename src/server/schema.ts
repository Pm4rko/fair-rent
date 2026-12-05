import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, index } from "drizzle-orm/sqlite-core";

const now = sql`(cast(unixepoch('subsecond') * 1000 as integer))`;
const created = () => integer("created_at", { mode: "timestamp_ms" }).default(now).notNull();
const updated = () => integer("updated_at", { mode: "timestamp_ms" }).default(now).$onUpdate(() => new Date()).notNull();

// --- Better Auth core tables (field names as Better Auth expects them) ---

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).default(false).notNull(),
  image: text("image"),
  createdAt: created(),
  updatedAt: updated(),
  /** Year of the last «Miete teilen» contribution: one per person and year, without linking the contribution. */
  rentSharedYear: integer("rent_shared_year"),
});

export const session = sqliteTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: created(),
    updatedAt: updated(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = sqliteTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp_ms" }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp_ms" }),
    scope: text("scope"),
    password: text("password"),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: created(),
  updatedAt: updated(),
});

// --- FairRent tables ---

/** The browser's FlowState, saved for a signed-in user (never contract file contents). */
export const flowSnapshot = sqliteTable("flow_snapshot", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  json: text("json").notNull(),
  updatedAt: updated(),
});

/** Opt-in for a deadline reminder by email. */
export const reminderOptIn = sqliteTable("reminder_opt_in", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  deadline: text("deadline").notNull(),
  createdAt: created(),
});

/**
 * An anonymously shared rent. Deliberately no user reference. The id is random (and is SQLite's rowid), so the storage
 * order does not reveal who shared when.
 */
export const rentContribution = sqliteTable(
  "rent_contribution",
  {
    id: integer("id").primaryKey(),
    canton: text("canton").notNull(),
    rooms: real("rooms").notNull(),
    netRent: integer("net_rent").notNull(),
    leaseStartYear: integer("lease_start_year").notNull(),
    // Optional details for sharper comparisons later (like with like): null when not given.
    extraCosts: integer("extra_costs"),
    area: integer("area"),
    nonProfit: integer("non_profit", { mode: "boolean" }),
    furnished: integer("furnished", { mode: "boolean" }),
    createdMonth: text("created_month").notNull(),
  },
  (t) => [index("contribution_group_idx").on(t.canton, t.rooms)],
);
