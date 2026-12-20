import { z } from "zod";
import { byId, tasks } from "../shared/catalog.ts";
import { routing, type Report } from "../shared/engine.ts";

export type LeadIntent = "report" | "alerts" | "call";

const brevoResponseSchema = z.object({
  messageId: z.string().min(1),
});

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function money(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Math.abs(amount) > 0 && Math.abs(amount) < 1 ? 2 : 0,
  }).format(amount);
}

function isValidFromAddress(from: string) {
  const trimmed = from.trim();
  const bracketMatch = trimmed.match(/<([^<>]+)>$/);
  const address = bracketMatch ? bracketMatch[1].trim() : trimmed;
  return z.string().email().safeParse(address).success;
}

export function emailConfig() {
  const key = process.env.BREVO_API_KEY?.trim() || "";
  const from = process.env.EMAIL_FROM?.trim() || "";
  const fromName = process.env.EMAIL_FROM_NAME?.trim() || "";
  if (!key || !from || !fromName || !isValidFromAddress(from)) return null;
  return { key, from, fromName };
}

export function buildReportEmail({
  report,
  reportId,
  origin,
  intent,
}: {
  report: Report;
  reportId: string;
  origin: string;
  intent: LeadIntent;
}) {
  const reportUrl = origin + "/r/" + encodeURIComponent(reportId);
  const modelName = (id: string) =>
    report.models?.[id]?.name ?? byId[id]?.name ?? id;
  const technicalOptimized =
    report.technicalOptimized ??
    report.optimized + report.levers.commitment;
  const technicalMonthly = report.current - technicalOptimized;
  const technicalAnnual = 12 * technicalMonthly;
  const savingsHeading =
    technicalAnnual >= 0
      ? `${money(technicalAnnual)} estimated technical annual savings`
      : `${money(Math.abs(technicalAnnual))} estimated technical annual increase`;
  const monthlySummary =
    technicalMonthly >= 0
      ? `${money(technicalMonthly)} / month`
      : `+${money(Math.abs(technicalMonthly))} / month`;

  const introByIntent: Record<LeadIntent, string> = {
    report:
      "Here is your saved TokenFold estimate with workload totals, recommended models, and a permanent share link.",
    alerts:
      "You requested price-drop updates for this workload. Keep your saved estimate link below for reference.",
    call: "Your TokenFold estimate and demonstration Meterline consultation request were saved. Because Meterline is fictional in this demo, no live calendar booking was scheduled.",
  };

  const subjectByIntent: Record<LeadIntent, string> = {
    report: `Your TokenFold cost report — ${savingsHeading}`,
    alerts: `TokenFold report & price-alert confirmation — ${savingsHeading}`,
    call: `TokenFold report & demo consultation request — ${savingsHeading}`,
  };

  const lineSummaries = report.lines.map((line, idx) => {
    const taskLabel = tasks[line.line.task];
    const currentModel = modelName(line.line.model);
    const targetModel = modelName(line.selected);
    const routingNote = line.share
      ? `${Math.round(line.share * 100)}% routed (${routing[line.line.task][1]}) to ${targetModel}`
      : line.selected === line.line.model
        ? `Keep ${currentModel}`
        : `Switch to ${targetModel}`;
    const delta =
      line.savings >= 0
        ? `Save ${money(line.savings)}/mo`
        : `+${money(Math.abs(line.savings))}/mo`;
    return {
      index: idx + 1,
      taskLabel,
      currentModel,
      routingNote,
      currentCost: money(line.current),
      optimizedCost: money(line.optimized),
      delta,
    };
  });

  const safeUrl = escapeHtml(reportUrl);
  const safeHeading = escapeHtml(savingsHeading);
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subjectByIntent[intent])}</title></head>
<body style="margin:0;padding:24px;background:#f8f9f5;color:#1c3227;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;line-height:1.5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dbe1d8;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;background:#163e30;color:#f5f8ef;">
        <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#c5e8a5;font-weight:600;">TokenFold by Meterline</div>
        <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;font-weight:600;">${safeHeading}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <p style="margin:0 0 18px;font-size:15px;">${escapeHtml(introByIntent[intent])}</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;background:#f4f7f1;border-radius:8px;border:1px solid #dbe1d8;">
          <tr>
            <td style="padding:14px 16px;font-size:13px;">
              <strong>Current monthly spend:</strong> ${escapeHtml(money(report.current))}<br>
              <strong>Technical optimized monthly spend:</strong> ${escapeHtml(money(technicalOptimized))}<br>
              <strong>Technical monthly change:</strong> ${escapeHtml(monthlySummary)}<br>
              <strong>Hypothetical committed capacity:</strong> ${escapeHtml(report.committed ? `−${money(report.levers.commitment)}` : `${money(report.commitmentOpportunity)} potential`)}<br>
              <strong>Final estimate after commitment:</strong> ${escapeHtml(money(report.optimized))}
            </td>
          </tr>
        </table>
        <h2 style="margin:0 0 10px;font-size:16px;color:#163e30;">Workload summary (${report.lines.length})</h2>
        <ul style="margin:0 0 22px;padding-left:20px;font-size:14px;">
          ${lineSummaries
            .map(
              (item) =>
                `<li style="margin-bottom:8px;"><strong>${escapeHtml(item.taskLabel)}</strong> (${escapeHtml(item.currentModel)} ${escapeHtml(item.currentCost)}/mo &rarr; ${escapeHtml(item.routingNote)}, ${escapeHtml(item.optimizedCost)}/mo · ${escapeHtml(item.delta)})</li>`,
            )
            .join("")}
        </ul>
        <p style="margin:0 0 20px;">
          <a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#163e30;color:#ffffff;text-decoration:none;border-radius:7px;font-weight:600;font-size:14px;">Open your public report</a>
        </p>
        <p style="margin:0;font-size:12px;color:#536056;">Direct link: <a href="${safeUrl}" style="color:#28603f;word-break:break-all;">${safeUrl}</a></p>
        <p style="margin:14px 0 0;font-size:12px;color:#536056;">Pricing snapshot: ${escapeHtml(report.catalogVersion ?? "latest")}. Your private email and company details are never included in the public report.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `TokenFold Cost Report — ${savingsHeading}`,
    "",
    introByIntent[intent],
    "",
    `Current monthly spend: ${money(report.current)}`,
    `Technical optimized monthly spend: ${money(technicalOptimized)}`,
    `Technical monthly change: ${monthlySummary}`,
    `Hypothetical committed capacity: ${report.committed ? `-${money(report.levers.commitment)}` : `${money(report.commitmentOpportunity)} potential`}`,
    `Final estimate after commitment: ${money(report.optimized)}`,
    "",
    "Workloads:",
    ...lineSummaries.map(
      (item) =>
        `${item.index}. ${item.taskLabel}: ${item.currentModel} (${item.currentCost}/mo) -> ${item.routingNote} (${item.optimizedCost}/mo, ${item.delta})`,
    ),
    "",
    `Open your public report: ${reportUrl}`,
    `Pricing snapshot: ${report.catalogVersion ?? "latest"}`,
  ].join("\n");

  return {
    subject: subjectByIntent[intent],
    html,
    text,
    reportUrl,
  };
}

export async function sendBrevoEmail({
  key,
  from,
  fromName,
  to,
  subject,
  html,
  text,
}: {
  key: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: fromName, email: from },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const responseText = (await res.text()).slice(0, 500);
    let detail = "";
    try {
      const parsed = JSON.parse(responseText) as {
        code?: string;
        message?: string;
      };
      detail = parsed.message ? `: ${parsed.message}` : parsed.code ? `: ${parsed.code}` : "";
    } catch {
      detail = responseText ? `: ${responseText.replace(/\s+/g, " ").trim()}` : "";
    }
    console.error("Brevo email rejected", {
      status: res.status,
      detail: detail.slice(0, 240),
    });
    throw new Error(`Email provider rejected request (${res.status})${detail}`);
  }
  const body = brevoResponseSchema.parse(await res.json());
  return body.messageId;
}
