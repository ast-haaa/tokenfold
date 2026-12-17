import express from "express";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { openDatabase } from "./db.ts";
import { api, findReport } from "./api.ts";
import { reportMetadata } from "./metadata.ts";
if (existsSync(".env")) process.loadEnvFile(".env");
const production =
  process.argv.includes("--production") ||
  process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 3000);
const origin = new URL(
  process.env.PUBLIC_ORIGIN ||
    process.env.RENDER_EXTERNAL_URL ||
    "http://localhost:" + port,
).origin;
if (production && !process.env.DATABASE_URL && !process.env.DATA_DIR)
  throw new Error(
    "Production requires DATABASE_URL or DATA_DIR on a persistent volume.",
  );
const db = await openDatabase();
const app = express();
app.disable("x-powered-by");
const trustHops = Math.max(
  0,
  Math.floor(Number(process.env.TRUST_PROXY_HOPS) || 0),
);
app.set("trust proxy", trustHops);
app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
  });
  next();
});
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api", api(db, origin));
const root = resolve(production ? "dist" : ".");
const vite = production
  ? null
  : await (
      await import("vite")
    ).createServer({ server: { middlewareMode: true }, appType: "custom" });
if (production) app.use(express.static(root, { index: false }));
else if (vite) app.use(vite.middlewares);
app.get(
  ["/", "/r/:id", "/library", "/methodology", "/example"],
  async (req, res) => {
    let html = await readFile(resolve(root, "index.html"), "utf8");
    if (req.params.id) {
      const report = await findReport(db, req.params.id);
      if (!report) res.status(404);
      else html = reportMetadata(html, report, String(req.params.id), origin);
    }
    if (vite) html = await vite.transformIndexHtml(req.originalUrl, html);
    res.type("html").send(html);
  },
);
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
const server = app.listen(port, production ? "0.0.0.0" : "127.0.0.1", () =>
  console.log("TokenFold listening on port " + port),
);
const shutdown = () => {
  server.close(() => {
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
