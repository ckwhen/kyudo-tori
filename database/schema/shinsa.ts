import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  unique, index, primaryKey, foreignKey,
  text, timestamp, uuid,
  varchar, integer
} from "drizzle-orm/pg-core";
import { ranks } from "./rank";
import { federations } from "./federation";
import { kyudojos } from "./kyudojo";

export const shinsas = pgTable("shinsas", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  type: integer("type").notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  deliveryMethodType: integer("delivery_method_type").notNull(),
  startAt: timestamp("start_at", { mode: "string" }),
  note: text("note"),
  sourceUrl: text("source_url"),
  sourcePageUrl: text("source_page_url"),
  infoStage: integer("info_stage").notNull().default(0),
  federationId: uuid("federation_id"),
  kyudojoId: uuid("kyudojo_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  unique("unique_shinsa").on(table.name, table.location, table.startAt),
  index("idx_shinsas_federation_id").on(table.federationId),
  index("idx_shinsas_kyudojo_id").on(table.kyudojoId),
  foreignKey({
    name: "fk_shinsas_federation",
    columns: [table.federationId],
    foreignColumns: [federations.id],
  }).onDelete('set null'),
  foreignKey({
    name: "fk_shinsas_kyudojo",
    columns: [table.kyudojoId],
    foreignColumns: [kyudojos.id],
  }).onDelete('set null'),
]);

export const ranksShinsas = pgTable("ranks_shinsas", {
  shinsaId: uuid("shinsa_id")
    .notNull(),
  rankId: uuid("rank_id")
    .notNull(),
}, (table) => [
  primaryKey({ name: "ranks_shinsas_pkey", columns: [ table.shinsaId, table.rankId ] }),
  foreignKey({
    name: "ranks_shinsas_shinsa_id_fkey",
    columns: [table.shinsaId],
    foreignColumns: [shinsas.id],
  }).onDelete('cascade'),
  foreignKey({
    name: "ranks_shinsas_rank_id_fkey",
    columns: [table.rankId],
    foreignColumns: [ranks.id],
  }),
]);

export const shinsasRelations = relations(shinsas, ({ many, one }) => ({
  ranksShinsas: many(ranksShinsas),
  federation: one(federations, {
    fields: [shinsas.federationId],
    references: [federations.id],
  }),
  kyudojo: one(kyudojos, {
    fields: [shinsas.kyudojoId],
    references: [kyudojos.id],
  }),
}));

export const ranksShinsasRelations = relations(ranksShinsas, ({ one }) => ({
  shinsa: one(shinsas, {
    fields: [ranksShinsas.shinsaId],
    references: [shinsas.id],
  }),
  rank: one(ranks, {
    fields: [ranksShinsas.rankId],
    references: [ranks.id],
  }),
}));
