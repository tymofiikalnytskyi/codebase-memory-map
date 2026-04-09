import { Pool } from "pg";

let pool: Pool | undefined;

export function getDbPool(): Pool | undefined {
  if (!process.env.DATABASE_URL) {
    return undefined;
  }

  pool ??= new Pool({
    connectionString: process.env.DATABASE_URL
  });

  return pool;
}
