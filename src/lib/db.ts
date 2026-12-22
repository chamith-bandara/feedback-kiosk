import { neon } from "@neondatabase/serverless";

/** Returns a Neon SQL query function configured from DATABASE_URL. */
export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }
  return neon(url);
}
