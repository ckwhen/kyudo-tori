import { pgTable, uuid, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { ranksShinsas } from "./shinsa";

export const ranks = pgTable("ranks", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 50 }).notNull().unique("ranks_code_key"),
  name: varchar("name", { length: 50 }).notNull().unique("ranks_name_key"),
  weight: integer("weight").notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
});

export const ranksRelations = relations(ranks, ({ many }) => ({
  ranksShinsas: many(ranksShinsas),
}));
