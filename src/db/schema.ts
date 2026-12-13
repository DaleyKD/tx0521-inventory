import { boolean, date, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  sortOrder: integer("sort_order").notNull(),
});

export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  /** Permanent ID. Never changes, even if the item is renamed (other apps can rely on it). */
  code: text("code").notNull().unique(),
  categoryId: integer("category_id").notNull().references(() => categories.id),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull(),
  onHand: integer("on_hand").notNull().default(0),
  onOrder: integer("on_order").notNull().default(0),
  needed: integer("needed").notNull().default(0),
  lastCounted: date("last_counted"),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
  updatedBy: text("updated_by"),
  archived: boolean("archived").notNull().default(false),
});

export const history = pgTable("history", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => items.id),
  field: text("field").notNull(),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  byName: text("by_name").notNull(),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/** Who may use the app. Neon Auth proves who someone is; this table says what they can do. */
export const members = pgTable("members", {
  email: text("email").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
