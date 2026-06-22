import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

// Accept Vercel's native Postgres env var (POSTGRES_URL) or the standard DATABASE_URL.
// On Vercel: add the "Vercel Postgres" (Neon) storage to your project — it injects
// POSTGRES_URL automatically. DATABASE_URL works everywhere else (Replit, Railway, etc.)
const connectionString =
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "No database connection string found. Set DATABASE_URL, or add Vercel Postgres storage to your project (it sets POSTGRES_URL automatically).",
  );
}

export const pool = new Pool({
  connectionString,
  ssl: connectionString.includes("sslmode=require") || connectionString.includes("neon.tech")
    ? { rejectUnauthorized: false }
    : false,
});

export const db = drizzle(pool, { schema });

export * from "./schema";
