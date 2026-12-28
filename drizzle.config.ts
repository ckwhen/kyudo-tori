import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./database/schema/index.ts",
  // staging_shinsas 是 shinsa-tori loader 的中轉表，不歸 Drizzle 管理
  tablesFilter: ["!staging_shinsas"],
  // 刻意不用 DATABASE_URL，避免誤對正式庫執行
  dbCredentials: { url: process.env.DRIZZLE_DATABASE_URL ?? "" },
});
