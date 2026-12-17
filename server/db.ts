import pg from "pg";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { Database } from "./storage.ts";
export async function openDatabase(): Promise<Database> {
  let db: Database;
  if (process.env.DATABASE_URL)
    db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  else {
    const dir = resolve(process.env.DATA_DIR || "data/tokenfold");
    await mkdir(dir, { recursive: true });
    const { PGlite } = await import("@electric-sql/pglite");
    db = new PGlite(dir);
  }
  await migrate(db);
  return db;
}
export async function migrate(db: Database) {
  await db.query(
    "CREATE TABLE IF NOT EXISTS reports (id uuid PRIMARY KEY, snapshot jsonb NOT NULL, created_at timestamptz DEFAULT now())",
  );
  await db.query(
    `CREATE TABLE IF NOT EXISTS leads (id uuid PRIMARY KEY, report_id uuid REFERENCES reports(id), email text NOT NULL, company text, role text, band text, intent text NOT NULL, emailed boolean DEFAULT false, created_at timestamptz DEFAULT now(), UNIQUE(report_id,email,intent))`,
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS quotas (bucket text NOT NULL, period bigint NOT NULL, used integer NOT NULL, PRIMARY KEY(bucket,period))",
  );
}
