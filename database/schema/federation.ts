import { sql } from "drizzle-orm";
import { pgTable, uuid, varchar, timestamp, index, foreignKey } from "drizzle-orm/pg-core";
import { regions, prefectures } from './region';

export const federations = pgTable("federations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull().unique("federations_name_key"),
  code: varchar("code", { length: 50 }).notNull().unique("uk_federations_code"),
  prefectureCode: varchar("prefecture_code", { length: 10 }),
  regionId: uuid("region_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  index("idx_federations_prefecture").on(table.prefectureCode),
  index("idx_federations_region_id").on(table.regionId),
  foreignKey({
    name: "fk_federation_prefecture",
    columns: [table.prefectureCode],
    foreignColumns: [prefectures.code],
  }).onDelete('set null'),
  foreignKey({
    name: "fk_federation_region",
    columns: [table.regionId],
    foreignColumns: [regions.id],
  }).onDelete('set null'),
]);
