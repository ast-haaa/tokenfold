import { useEffect, useState } from "react";
import {
  Check,
  Clipboard,
  Layers3,
  Mail,
  Share2,
  TrendingDown,
} from "lucide-react";
import {
  byId,
  sources,
  tasks,
  qualities,
  tierNames,
  checked,
} from "../shared/catalog.ts";
import {
  calculate,
  leverNames,
  routing,
  type Report as Snapshot,
  type Lever,
} from "../shared/engine.ts";
import { sample } from "../shared/schema.ts";
import { count, Link, money, Notice, request, standalone } from "./common.tsx";
const example = () =>
  calculate([
    sample,
    {
      ...sample,
      model: "claude-sonnet-5-5",
      task: "extract",
      requests: 200000,
      input: 800,
      output: 80,
      batch: 100,
      prefix: 0,
    },
  ]);
function Contact({ id, report }: { id: string; report: Snapshot }) {
  const [open, setOpen] = useState(false),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false);
  const technicalMonthly = report.monthly - report.levers.commitment;
  const low = technicalMonthly < 50,
    high = technicalMonthly > 1000;
  const [intent, setIntent] = useState("report");
  return (
    <section className="contact panel">
      <div>
        <div className="eyebrow">
          <Mail size={15} /> KEEP YOUR REPORT
        </div>
        <h2>
          {low
            ? report.monthly <= 0
              ? "Already optimized at this quality floor."
              : "A lean setup already."
            : high
              ? "Put your savings to work."
              : "Save your cost report."}
        </h2>
        <p>
          {low
            ? "There is little room to cut spend without relaxing quality. Get a note when model prices drop for this stack."
            : high
              ? "Request a demo Meterline consultation about routing and committed capacity (demonstration flow — no live booking calendar)."
              : "Get a copy of this estimate in your inbox."}
        </p>
        <p className="fine">
          A fictional 20% Meterline commitment{" "}
          {report.committed ? "accounts for" : "could save another"}{" "}
          {money(report.commitmentOpportunity)}/month.
        </p>
      </div>
      {!open ? (
        <div className="actions">
          <button
            className="primary"
            onClick={() => {
              setOpen(true);
              setIntent(high ? "call" : low ? "alerts" : "report");
            }}
          >
            {high
              ? "Request demo consultation"
              : low
                ? "Notify me of price drops"
                : "Email my report"}
          </button>
          {(low || high) && (
            <button
              className="secondary"
              onClick={() => {
                setOpen(true);
                setIntent("report");
              }}
            >
              Email my report
            </button>
          )}
        </div>
      ) : (
        <form
          className="lead-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg("");
            const values = Object.fromEntries(new FormData(e.currentTarget));
            try {
              const result = await request<{
                delivered: boolean;
                message?: string;
              }>("/api/leads", { ...values, intent, reportId: id });
              setMsg(
                result.message ||
                  (result.delivered
                    ? "Email accepted for delivery. Check your inbox for the report."
                    : "Saved."),
              );
            } catch (e) {
              setMsg((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <label className="field">
            <span>Email address</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@company.com"
            />
          </label>
          <details>
            <summary>Company details (optional)</summary>
            <div className="grid2">
              <label className="field">
                <span>Company</span>
                <input
                  name="company"
                  maxLength={100}
                  autoComplete="organization"
                />
              </label>
              <label className="field">
                <span>Role</span>
                <input
                  name="role"
                  maxLength={100}
                  autoComplete="organization-title"
                />
              </label>
            </div>
            <label className="field">
              <span>Monthly LLM spend</span>
              <select name="band" defaultValue="">
                <option value="">Choose a band</option>
                {["Under $1k", "$1k–$10k", "$10k–$50k", "$50k+"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </details>
          <button disabled={busy} className="primary">
            {busy
              ? "Saving…"
              : intent === "call"
                ? "Request demo consultation & email report"
                : intent === "alerts"
                  ? "Subscribe and email report"
                  : "Send report"}
          </button>
          <p className="fine">
            Your contact details are private.{" "}
            {intent === "alerts"
              ? "You are opting in to price-drop updates."
              : intent === "call"
                ? "Demonstration flow: Meterline is fictional here, so no live calendar call is booked."
                : ""}
          </p>
          {msg && <Notice>{msg}</Notice>}
        </form>
      )}
    </section>
  );
}
export default function ReportPage({ id }: { id?: string }) {
  const [report, setReport] = useState<Snapshot | null>(null),
    [error, setError] = useState(""),
    [copied, setCopied] = useState(false),
    [shared, setShared] = useState(false),
    [shareError, setShareError] = useState(false);
  useEffect(() => {
    let active = true;
    setReport(null);
    setError("");
    setCopied(false);
    setShared(false);
    setShareError(false);
    if (!id) {
      setReport(example());
      return;
    }
    if (standalone) {
      try {
        if (id.length > 8000) throw new Error();
        const payload = JSON.parse(
          atob(id.replaceAll("_", "/").replaceAll("-", "+")),
        );
        setReport(calculate(payload.lines, payload.committed === true));
      } catch {
        setError("This report link is incomplete.");
      }
      return;
    }
    request<Snapshot>("/api/reports/" + id)
      .then((v) => {
        if (active) setReport(v);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id]);
  if (!report)
    return (
      <main className="wrap main">
        <div className="panel">
          <h1>{error || "Loading report…"}</h1>
          <Link href="/">Back to calculator</Link>
        </div>
      </main>
    );
  const r = report;
  const modelMeta = (modelId: string) => r.models?.[modelId] ?? byId[modelId];
  const technicalOptimized =
    r.technicalOptimized ??
    r.optimized + r.levers.commitment;
  const technicalMonthly = r.current - technicalOptimized;
  const technicalAnnual = 12 * technicalMonthly;
  const annualLabel =
    technicalAnnual >= 0 ? "Technical annual savings" : "Technical annual increase";
  const monthlyLabel =
    technicalMonthly >= 0
      ? "Technical monthly savings"
      : "Technical monthly increase";
  const savingsPercent =
    r.current > 0
      ? Math.round((Math.abs(technicalMonthly) / r.current) * 100)
      : 0;
  const shareText =
    technicalMonthly >= 0
      ? `This workload could save ${money(technicalMonthly)} per month from technical optimization.`
      : `This workload has an estimated ${money(Math.abs(technicalMonthly))} monthly cost increase.`;
  return (
    <main className="wrap main report">
      <div className="report-head">
        <div>
          <div className="eyebrow">
            <TrendingDown size={16} />{" "}
            {id ? "WORKLOAD ANALYSIS" : "EXAMPLE REPORT"}
          </div>
          <h1>
            Your savings report<span>.</span>
          </h1>
          <p>
            {r.lines.length} workload {r.lines.length === 1 ? "line" : "lines"}{" "}
            · USD · Prices checked {r.catalogVersion ?? checked}
          </p>
          <p className="fine">
            Metered LLM API cost estimate, not a fixed-price AI subscription.
          </p>
        </div>
        <button
          className="secondary"
          onClick={async () => {
            try {
              if (navigator.share) {
                await navigator.share({
                  title:
                    r.monthly >= 0
                      ? "TokenFold savings report"
                      : "TokenFold cost report",
                  text: shareText,
                  url: location.href,
                });
                setShared(true);
              } else {
                await navigator.clipboard.writeText(location.href);
                setCopied(true);
              }
            } catch {
              if (!(typeof navigator.share === "function")) setShareError(true);
            }
          }}
        >
          {copied || shared ? <Check size={15} /> : <Share2 size={15} />}{" "}
          {copied ? "Link copied" : shared ? "Report shared" : "Copy report link"}
        </button>
      </div>
      {shareError && (
        <label className="field">
          Public link
          <input
            readOnly
            value={location.href}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
      <div className="metrics">
        <div>
          <span>Current monthly spend</span>
          <strong>{money(r.current)}</strong>
        </div>
        <div>
          <span>Technical optimized monthly spend</span>
          <strong>{money(technicalOptimized)}</strong>
        </div>
        <div>
          <span>{monthlyLabel}</span>
          <strong>{money(Math.abs(technicalMonthly))}</strong>
          <small>
            {technicalMonthly >= 0
              ? `${savingsPercent}% of current spend`
              : `${savingsPercent}% above current spend`}
          </small>
        </div>
        <div>
          <span>{annualLabel}</span>
          <strong>{money(Math.abs(technicalAnnual))}</strong>
        </div>
      </div>
      <div className="report-grid">
        <section className="panel">
          <div className="eyebrow">
            <Layers3 size={15} /> WORKLOADS
          </div>
          <h2>Model recommendations</h2>
          {r.lines.map((l, i) => (
            <article className="rec" key={i}>
              <div className="line-head">
                <span className="line-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{tasks[l.line.task]}</h3>
              </div>
              <p className="fine">
                {count(l.line.requests)} requests / month ·{" "}
                {l.line.input.toLocaleString()} input ·{" "}
                {l.line.output.toLocaleString()} output ·{" "}
                {qualities[l.line.quality]}
              </p>
              <div className="model-change">
                <span>
                  {modelMeta(l.line.model)?.name ?? l.line.model}
                  <small>{money(l.current)}/mo</small>
                </span>
                <span>
                  {l.share ? Math.round(l.share * 100) + "% to " : ""}
                  {modelMeta(l.selected)?.name ?? l.selected}
                  <small>{money(l.optimized)}/mo</small>
                </span>
              </div>
              <p>
                {l.share
                  ? `Route ${Math.round(l.share * 100)}% of traffic covering ${routing[l.line.task][1]} to ${modelMeta(l.selected)?.name ?? l.selected}. Keep the remaining requests on ${modelMeta(l.line.model)?.name ?? l.line.model}.`
                  : l.selected === l.line.model
                    ? "The current model has the lowest estimated cost at this task’s quality floor."
                    : (modelMeta(l.selected)?.name ?? l.selected) +
                      " has the lowest estimated monthly cost among models meeting this task’s quality floor."}
              </p>
              {l.selected !== l.line.model && (
                <p className="fine tradeoff-note">
                    Quality tiers are engineering estimates, not a workload-specific guarantee. A switch can change accuracy, latency, safety or data-handling behavior—run held-out prompts and representative evaluation before changing production traffic.
                </p>
              )}
              <b className="saving">
                {l.savings >= 0 ? "Save " : "Additional spend "}
                {money(Math.abs(l.savings))}/month
              </b>
              <details className="options" open>
                <summary>
                  <Clipboard size={15} /> Top model options{" "}
                </summary>
                {l.options.map((o) => {
                  const candidate = modelMeta(o.model);
                  return (
                    <div className="option" key={o.model}>
                      <div>
                        <b>{candidate?.name ?? o.model}</b>
                        <span>
                          {tierNames[o.tier]} · {money(o.net)}/mo
                        </span>
                      </div>
                      <small>
                        {candidate
                          ? `${candidate.tradeoff} Input $${candidate.input} / output $${candidate.output} per 1M.`
                          : "Catalog pricing unavailable for this snapshot model."}
                      </small>
                    </div>
                  );
                })}
              </details>
            </article>
          ))}
        </section>
        <aside className="panel lever-panel">
          <div className="eyebrow">
            <TrendingDown size={15} /> COST BREAKDOWN
          </div>
          <h2>Savings by lever</h2>
          <p className="fine">Technical monthly contribution. These amounts add to the technical savings.</p>
          {(["downgrade", "routing", "caching", "batch"] as Lever[]).map((k) => (
            <div className="lever" key={k}>
              <div>
                <span>{leverNames[k]}</span>
                <b>{money(r.levers[k])}</b>
              </div>
              <div className="track">
                <i
                  style={{
                    width:
                      r.current > 0
                        ? `${Math.min(100, (100 * Math.abs(r.levers[k])) /
                            Math.max(1, r.levers.downgrade + r.levers.routing + r.levers.caching + r.levers.batch))}%`
                        : "0%",
                  }}
                />
              </div>
            </div>
          ))}
          <div className="commitment-separate">
            <span>Hypothetical committed capacity</span>
            <b>{r.committed ? `−${money(r.levers.commitment)}` : `${money(r.commitmentOpportunity)} potential`}</b>
          </div>
        </aside>
      </div>
      <section className="provenance panel" aria-labelledby="pricing-sources">
        <div>
          <div className="eyebrow">SOURCES</div>
          <h2 id="pricing-sources">Pricing verified {r.catalogVersion ?? checked}</h2>
          <p className="fine">
            USD · published text-token rates
          </p>
        </div>
        <div className="source-list">
          {[...new Set(Object.values(r.models ?? {}).map((m) => m.provider))].map((provider) => (
            <a key={provider} href={sources[provider]} target="_blank" rel="noreferrer">
              {provider} pricing
            </a>
          ))}
        </div>
      </section>
      {id ? (
        standalone ? (
          <div className="panel contact">
            <div>
              <h2>Keep your estimate</h2>
              <p>
                The share link contains your workload assumptions. Bookmark it
                or copy it to share. This browser-only edition keeps contact
                information off the server.
              </p>
              <p className="fine">
                A 20% commitment{" "}
                {r.committed ? "accounts for" : "could save another"}{" "}
                {money(r.commitmentOpportunity)} each month.
              </p>
            </div>
          </div>
        ) : (
          <Contact id={id} report={r} />
        )
      ) : (
        <div className="panel example-cta">
          <h2>What could your workload save?</h2>
          <Link className="primary" href="/">
            Build my workload
          </Link>
        </div>
      )}
      <Link href="/" className="bottom-link">
        Back to workload builder
      </Link>
    </main>
  );
}
