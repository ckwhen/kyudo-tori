import { pgTable, uuid, varchar, integer, index, foreignKey, timestamp } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const regions = pgTable("regions", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 50 }).notNull().unique("regions_code_key"),
  nameJa: varchar("name_ja", { length: 100 }).notNull().unique("regions_name_ja_key"),
  weight: integer("weight").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
});

export const prefectures = pgTable("prefectures", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 10 }).notNull().unique("prefectures_code_key"),
  nameJa: varchar("name_ja", { length: 100 }).notNull(),
  nameEn: varchar("name_en", { length: 100 }).notNull(),
  regionId: uuid("region_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
}, (table) => [
  index("idx_prefectures_region_id").on(table.regionId),
  foreignKey({
    name: "fk_prefectures_region",
    columns: [table.regionId],
    foreignColumns: [regions.id],
  }).onDelete('set null'),
]);

export const regionsRelations = relations(regions, ({ many }) => ({
  prefectures: many(prefectures),
}));

export const prefecturesRelations = relations(prefectures, ({ one }) => ({
  region: one(regions, {
    fields: [prefectures.regionId],
    references: [regions.id],
  }),
}));