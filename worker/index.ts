import express from "express";
import { env } from "cloudflare:workers";
import { handleAsNodeRequest } from "cloudflare:node";
import { api, findReport } from "../server/api.ts";
import { reportMetadata } from "../server/metadata.ts";
import type { Database } from "../server/storage.ts";
import type { D1Database, Fetcher } from "@cloudflare/workers-types";

const bindings = env as unknown as { DB: D1Database; ASSETS: Fetcher };
const db: Database = {
  async query<T extends Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ) {
    // D1 accepts numbered SQLite placeholders. All SQL originates in server code.
    const statement = bindings.DB.prepare(sql.replace(/\$(\d+)/g, "?$1"));
    const { results } = await statement.bind(...params).all<T>();
    const rows = results.map((row) =>
      typeof row.snapshot === "string"
        ? { ...row, snapshot: JSON.parse(row.snapshot) }
        : row,
    );
    return { rows };
  },
};
let schemaReady = false;
async function initialize() {
  if (schemaReady) return;
  const statements = [
    "CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP)",
    "CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, report_id TEXT REFERENCES reports(id), email TEXT NOT NULL, company TEXT, role TEXT, band TEXT, intent TEXT NOT NULL, emailed INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(report_id,email,intent))",
    "CREATE TABLE IF NOT EXISTS quotas (bucket TEXT NOT NULL, period INTEGER NOT NULL, used INTEGER NOT NULL, PRIMARY KEY(bucket,period))",
  ];
  await bindings.DB.batch(statements.map((sql) => bindings.DB.prepare(sql)));
  schemaReady = true;
}
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
const origin = (req: express.Request) => {
  const host = req.get("x-forwarded-host") || req.get("host") || req.hostname;
  const proto = req.protocol === "http" ? "http" : "https";
  return proto + "://" + host;
};
app.use(async (_req, _res, next) => {
  await initialize();
  next();
});
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});
app.get("/r/:id", async (req, res) => {
  const reqOrigin = origin(req);
  const template = await bindings.ASSETS.fetch(reqOrigin + "/index.html");
  const html = await template.text();
  const report = await findReport(db, req.params.id);
  if (!report) {
    res.status(404).type("html").send(html);
    return;
  }
  res.type("html").send(reportMetadata(html, report, req.params.id, reqOrigin));
});
app.use("/api", api(db, origin));
const finalErrorHandler: express.ErrorRequestHandler = (
  err,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  res.status(500).send("Service unavailable.");
};
app.use(finalErrorHandler);
app.listen(8080);
export default {
  async fetch(request: Request) {
    const url = new URL(request.url);
    if (
      url.pathname.startsWith("/api/") ||
      url.pathname.startsWith("/r/") ||
      url.pathname === "/health"
    ) {
      // Cloudflare sets CF-Connecting-IP. Replace any incoming proxy chain.
      const headers = new Headers(request.headers);
      headers.set(
        "x-forwarded-for",
        request.headers.get("cf-connecting-ip") || "unknown",
      );
      headers.set("x-forwarded-host", url.host);
      headers.set("x-forwarded-proto", url.protocol.replace(":", ""));
      return handleAsNodeRequest(8080, new Request(request, { headers }));
    }
    const path = ["/", "/library", "/methodology", "/example"].includes(
      url.pathname,
    )
      ? "/index.html"
      : url.pathname;
    return bindings.ASSETS.fetch(new URL(path, url.origin).href);
  },
};
