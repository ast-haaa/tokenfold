import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createApp } from "./app.ts";
import { openDatabase } from "./db.ts";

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
const trustHops = Math.max(
  0,
  Math.floor(Number(process.env.TRUST_PROXY_HOPS) || 0),
);
const root = resolve(production ? "dist" : ".");
const vite = production
  ? null
  : await (
      await import("vite")
    ).createServer({ server: { middlewareMode: true }, appType: "custom" });
const app = createApp({ db, origin, root, production, trustHops, vite });
const server = app.listen(port, production ? "0.0.0.0" : "127.0.0.1", () =>
  console.log("TokenFold listening on port " + port),
);
const shutdown = () => {
  server.close(async () => {
    await db.close().catch(() => {});
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
