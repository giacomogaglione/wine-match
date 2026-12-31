import { config } from "dotenv"
import { defineConfig } from "drizzle-kit"

config({ path: ".env.local" })

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  // `neon_auth` belongs to Neon's managed auth; never create or alter it.
  schemaFilter: ["public"],
  dbCredentials: {
    // Migrations need a direct connection, not the pgbouncer pool.
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!,
  },
})
