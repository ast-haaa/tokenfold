import express from "express";
import { randomUUID, createHash } from "node:crypto";
import { z } from "zod";
import { linesSchema } from "../shared/schema.ts";
import { calculate, type Report } from "../shared/engine.ts";
import { executeIntake, InputBudgetError, prepareIntake } from "./intake.ts";
import {
  budgetPeriod,
  DAILY_BUDGET_BUCKET,
  DAILY_BUDGET_MICROS,
  reconcile,
  reserve,
  type Database,
} from "./storage.ts";
import { socialCard } from "./social.ts";
import { buildReportEmail, emailConfig, sendBrevoEmail } from "./email.ts";

const uuid = z.string().uuid();
const leadSchema = z
  .object({
    reportId: uuid,
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((v) => v.toLowerCase()),
    company: z.string().trim().max(100).default(""),
    role: z.string().trim().max(100).default(""),
    band: z
      .enum(["", "Under $1k", "$1k–$10k", "$10k–$50k", "$50k+"])
      .default(""),
    intent: z.enum(["report", "alerts", "call"]),
  })
  .strict();
export async function findReport(db: Database, id: unknown) {
  if (!uuid.safeParse(id).success) return undefined;
  return (
    await db.query<{ snapshot: Report }>(
      "SELECT snapshot FROM reports WHERE id=$1",
      [id],
    )
  ).rows[0]?.snapshot;
}
export function api(
  db: Database,
  origin: string | ((req: express.Request) => string),
) {
  const router = express.Router();
  router.use(express.json({ limit: "20kb" }));
  const limit =
    (kind: string, max: number): express.RequestHandler =>
    async (req, res, next) => {
      const window = Math.floor(Date.now() / 3600000);
      const ip = createHash("sha256")
        .update(
          window + ":" + (req.ip || req.socket?.remoteAddress || "unknown"),
        )
        .digest("hex");
      if (!(await reserve(db, kind + "-" + ip, window, max))) {
        res
          .status(429)
          .json({ error: "Hourly limit reached. Try again in an hour." });
        return;
      }
      next();
    };
  router.post("/intake", limit("intake", 5), async (req, res) => {
    const { description } = z
      .object({ description: z.string().trim().min(8).max(2000) })
      .strict()
      .parse(req.body);
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      res.status(503).json({
        error: "AI intake is off. Enter your workload in the manual form.",
      });
      return;
    }
    let prepared;
    try {
      prepared = prepareIntake(description);
    } catch (err) {
      if (err instanceof InputBudgetError) {
        res.status(413).json({ error: "This input is too long." });
        return;
      }
      throw err;
    }
    const period = budgetPeriod();
    if (
      !(await reserve(
        db,
        DAILY_BUDGET_BUCKET,
        period,
        DAILY_BUDGET_MICROS,
        prepared.worstCaseMicros,
      ))
    ) {
      res.status(429).json({
        error: "Today’s AI budget is used. The manual form is ready.",
      });
      return;
    }
    try {
      const { data, actualMicros } = await executeIntake(prepared, key);
      if (actualMicros !== null) {
        await reconcile(
          db,
          DAILY_BUDGET_BUCKET,
          period,
          prepared.worstCaseMicros,
          actualMicros,
        ).catch(() => {});
      }
      res.json(data);
    } catch (err) {
      // Conservative policy: keep worst-case reservation when provider charge is uncertain.
      console.error("Gemini intake failed", {
        error: err instanceof Error ? err.message : "Unknown provider error",
      });
      const providerStatus =
        err instanceof Error &&
        /^Intake unavailable \(\d{3}\)$/.test(err.message)
          ? err.message
          : null;
      res.status(503).json({
        error:
          providerStatus
            ? `AI intake provider unavailable: ${providerStatus}. Review the manual form instead.`
            : "AI intake could not return a complete workload. Review the manual form instead.",
      });
    }
  });
  router.post("/reports", limit("reports", 60), async (req, res) => {
    const { lines, committed } = z
      .object({ lines: linesSchema, committed: z.boolean().default(false) })
      .strict()
      .parse(req.body);
    const snapshot = calculate(lines, committed);
    const id = randomUUID();
    await db.query(
      "INSERT INTO reports(id,version,snapshot) VALUES($1,$2,$3)",
      [id, snapshot.version, JSON.stringify(snapshot)],
    );
    res.status(201).json({ id, report: snapshot });
  });
  router.get("/reports/:id", async (req, res) => {
    const report = await findReport(db, req.params.id);
    if (!report) {
      res.status(404).json({ error: "Report not found." });
      return;
    }
    res.json(report);
  });
  router.get("/cards/:id.png", async (req, res) => {
    const report = await findReport(db, req.params.id);
    if (!report) {
      res.sendStatus(404);
      return;
    }
    res
      .type("png")
      .set("Cache-Control", "public, max-age=86400")
      .send(await socialCard(report));
  });
  router.post("/leads", limit("leads", 5), async (req, res) => {
    const l = leadSchema.parse(req.body);
    const report = await findReport(db, l.reportId);
    if (!report) {
      res.status(404).json({ error: "This report does not exist." });
      return;
    }
    const { rows } = await db.query<{ id: string; emailed: boolean }>(
      `INSERT INTO leads(id,report_id,email,company,role,band,intent) VALUES($1,$2,$3,$4,$5,$6,$7)
      ON CONFLICT(report_id,email,intent) DO UPDATE SET company=excluded.company,role=excluded.role,band=excluded.band,updated_at=now() RETURNING id,emailed`,
      [randomUUID(), l.reportId, l.email, l.company, l.role, l.band, l.intent],
    );
    const lead = rows[0];
    if (lead.emailed) {
      res.json({
        delivered: true,
        alreadySent: true,
        message: "This report was already sent to your inbox.",
      });
      return;
    }
    const mail = emailConfig();
    if (!mail) {
      res.json({
        delivered: false,
        message:
          "Saved. Email delivery is off on this instance. Copy the public link to keep your report.",
      });
      return;
    }
    const recipient = createHash("sha256").update(l.email).digest("hex");
    if (!(await reserve(db, "recipient-" + recipient, budgetPeriod(), 3))) {
      res.status(429).json({
        error:
          "Saved. The daily email limit for this address has been reached.",
      });
      return;
    }
    const requestOrigin = typeof origin === "string" ? origin : origin(req);
    const emailPayload = buildReportEmail({
      report,
      reportId: l.reportId,
      origin: requestOrigin,
      intent: l.intent,
    });
    try {
      await sendBrevoEmail({
        key: mail.key,
        from: mail.from,
        fromName: mail.fromName,
        to: l.email,
        subject: emailPayload.subject,
        html: emailPayload.html,
        text: emailPayload.text,
      });
    } catch (err) {
      const reason =
        err instanceof Error ? err.message.slice(0, 200) : "Delivery failed";
      await db
        .query("UPDATE leads SET email_error=$2,updated_at=now() WHERE id=$1", [
          lead.id,
          reason,
        ])
        .catch(() => {});
      res.status(503).json({
        error:
          "Your details were saved, but delivery failed. Copy the report link or try again.",
      });
      return;
    }
    try {
      await db.query(
        "UPDATE leads SET emailed=true,email_error=NULL,updated_at=now() WHERE id=$1",
        [lead.id],
      );
    } catch {
      // Provider acceptance is the delivery outcome; a bookkeeping failure must
      // not make a successfully accepted email appear to have failed.
      console.error("Lead delivery status update failed");
    }
    res.json({
      delivered: true,
      message:
        "Email accepted for delivery. Check your inbox for the report.",
    });
  });
  router.use((_req, res) => {
    res.status(404).json({ error: "Endpoint not found." });
  });
  const errors: express.ErrorRequestHandler = (err, _req, res, _next) => {
    if (res.headersSent) {
      _next(err);
      return;
    }
    if (err instanceof z.ZodError || err.type === "entity.parse.failed")
      res.status(400).json({ error: "Check the field values and try again." });
    else if (err.type === "entity.too.large")
      res.status(413).json({ error: "This input is too long." });
    else
      res.status(503).json({ error: "Storage is unavailable. Please retry." });
  };
  router.use(errors);
  return router;
}
