import express from "express";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { ViteDevServer } from "vite";
import { api, findReport } from "./api.ts";
import { missingReportMetadata, reportMetadata } from "./metadata.ts";
import type { Database } from "./storage.ts";

export function createApp({
  db,
  origin,
  root,
  production,
  trustHops = 0,
  vite = null,
}: {
  db: Database;
  origin: string;
  root: string;
  production: boolean;
  trustHops?: number;
  vite?: ViteDevServer | null;
}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", trustHops);
  app.use((_req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "DENY",
    });
    next();
  });
  app.get("/health", async (_req, res) => {
    try {
      await db.query("SELECT 1");
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false });
    }
  });
  app.use("/api", api(db, origin));
  if (production) app.use(express.static(root, { index: false }));
  else if (vite) app.use(vite.middlewares);
  app.get(
    ["/", "/r/:id", "/library", "/methodology", "/example"],
    async (req, res) => {
      let html = await readFile(resolve(root, "index.html"), "utf8");
      if (req.params.id) {
        const report = await findReport(db, req.params.id);
        if (!report) {
          res.status(404);
          html = missingReportMetadata(html);
        } else {
          html = reportMetadata(html, report, String(req.params.id), origin);
        }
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
  return app;
}
