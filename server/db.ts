import pg from "pg";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { Database } from "./storage.ts";
export interface ManagedDatabase extends Database {
  close(): Promise<void>;
}
export async function openDatabase(): Promise<ManagedDatabase> {
  if (process.env.DATABASE_URL) {
    const pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
    pool.on("error", (err) => {
      console.error("PostgreSQL pool background error:", err.message);
    });
    const managed: ManagedDatabase = {
      query: (sql, params) => pool.query(sql, params),
      close: () => pool.end(),
    };
    await migrate(managed);
    return managed;
  }
  const dir = resolve(process.env.DATA_DIR || "data/tokenfold");
  await mkdir(dir, { recursive: true });
  const { PGlite } = await import("@electric-sql/pglite");
  const pglite = new PGlite(dir);
  const managed: ManagedDatabase = {
    query: (sql, params) => pglite.query(sql, params),
    close: () => pglite.close(),
  };
  await migrate(managed);
  return managed;
}
export async function migrate(db: Database) {
  await db.query(
    `CREATE TABLE IF NOT EXISTS reports (
      id uuid PRIMARY KEY,
      version integer NOT NULL DEFAULT 1,
      snapshot jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`,
  );
  await db.query(
    "ALTER TABLE reports ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 1",
  );
  await db.query(
    `CREATE TABLE IF NOT EXISTS leads (
      id uuid PRIMARY KEY,
      report_id uuid NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
      email text NOT NULL,
      company text NOT NULL DEFAULT '',
      role text NOT NULL DEFAULT '',
      band text NOT NULL DEFAULT '',
      intent text NOT NULL CHECK (intent IN ('report', 'alerts', 'call')),
      emailed boolean NOT NULL DEFAULT false,
      email_error text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE(report_id, email, intent)
    )`,
  );
  await db.query("ALTER TABLE leads ADD COLUMN IF NOT EXISTS email_error text");
  await db.query(
    "ALTER TABLE leads ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()",
  );
  await db.query(
    "CREATE INDEX IF NOT EXISTS leads_report_id_idx ON leads(report_id)",
  );
  await db.query(
    `CREATE TABLE IF NOT EXISTS quotas (
      bucket text NOT NULL,
      period bigint NOT NULL,
      used integer NOT NULL CHECK (used >= 0),
      PRIMARY KEY(bucket, period)
    )`,
  );
  await db.query(
    "CREATE INDEX IF NOT EXISTS quotas_period_idx ON quotas(period)",
  );
}
