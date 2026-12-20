import { useState } from "react";
import {
  Box,
  ChartNoAxesColumnIncreasing,
  Check,
  Copy,
  Layers3,
  ListFilter,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  byId,
  models,
  providers,
  qualities,
  tasks,
  type Provider,
} from "../shared/catalog.ts";
import {
  fields,
  lineSchema,
  linesSchema,
  publicLines,
  sample,
  type Line,
  type ReviewedLine,
} from "../shared/schema.ts";
import { charges } from "../shared/engine.ts";
import {
  count,
  Hero,
  money,
  navigate,
  Notice,
  request,
  standalone,
} from "./common.tsx";
import type { ReactNode } from "react";
const storageKey = "tokenfold.workspace.v1";
function restore() {
  const empty = {
    lines: [{ ...sample }] as ReviewedLine[],
    text: "",
    review: false,
    example: true,
    tab: "manual",
    commit: false,
  };
  try {
    const s = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!Array.isArray(s?.lines) || s.lines.length < 1 || s.lines.length > 8)
      return empty;
    const lines: ReviewedLine[] = s.lines.map((l: ReviewedLine) => ({
      ...lineSchema.parse(Object.fromEntries(fields.map((k) => [k, l[k]]))),
      inferred: fields.filter((k) => l.inferred?.includes(k)),
    }));
    return {
      lines,
      text: typeof s.text === "string" ? s.text.slice(0, 2000) : "",
      review: s.review === true,
      example: s.example === false ? false : true,
      tab: s.tab === "ai" ? "ai" : "manual",
      commit: s.commit === true,
    };
  } catch {
    return empty;
  }
}
function Field({
  name,
  inferred,
  children,
}: {
  name: string;
  inferred?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>
        {name} {inferred && <small>Inferred</small>}
      </span>
      {children}
    </label>
  );
}
function Select({
  children,
  value,
  onChange,
}: {
  children: ReactNode;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="select-wrap">
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  );
}
function Editor({
  line,
  index,
  change,
  copy,
  remove,
  showExample,
}: {
  line: ReviewedLine;
  index: number;
  change: (l: ReviewedLine) => void;
  copy?: () => void;
  remove?: () => void;
  showExample?: boolean;
}) {
  const m = byId[line.model];
  const edit = <K extends keyof Line>(key: K, value: Line[K]) =>
    change({
      ...line,
      [key]: value,
      inferred: line.inferred?.filter((k) => k !== key),
    });
  const inferred = (k: keyof Line) => line.inferred?.includes(k);
  const num = (
    key: "requests" | "input" | "output",
    title: string,
    max: number,
  ) => {
    const help =
      key === "input"
        ? "Prompt text plus context sent to the model for each request."
        : key === "output"
          ? "Generated text, including reasoning tokens where the API bills them."
          : "Estimated API calls billed by the provider in one month.";
    return (
      <div className="field">
        <Field name={title} inferred={inferred(key)}>
          <input
            type="number"
            min="1"
            max={max}
            required
            step="1"
            value={line[key] || ""}
            onChange={(e) => edit(key, Number(e.target.value))}
          />
        </Field>
        <small className="field-help">{help}</small>
      </div>
    );
  };
  return (
    <div className="editor">
      <div className="line-head">
        <span className="line-number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3>Workload {index + 1}</h3>
        {showExample && index === 0 && (
          <span className="example-label">Example workload</span>
        )}
        <div className="line-actions">
          {copy && (
            <button
              type="button"
              className="icon"
              aria-label={"Duplicate workload " + (index + 1)}
              title="Duplicate workload"
              onClick={copy}
            >
              <Copy size={15} />
            </button>
          )}
          {remove && (
            <button
              type="button"
              className="icon"
              aria-label={"Remove workload " + (index + 1)}
              title="Remove workload"
              onClick={remove}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>
      <div className="grid2">
        <Field name="Provider" inferred={inferred("model")}>
          <Select
            value={m.provider}
            onChange={(v) =>
              edit(
                "model",
                models.find((x) => x.provider === (v as Provider))?.id ??
                  line.model,
              )
            }
          >
            {providers.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Field>
        <Field name="Current model" inferred={inferred("model")}>
          <Select value={m.id} onChange={(v) => edit("model", v)}>
            {models
              .filter((x) => x.provider === m.provider)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
          </Select>
        </Field>
      </div>
      <div className="grid3">
        {num("requests", "Requests / month", 1e9)}
        {num("input", "Input tokens / request", 96000)}
        {num("output", "Output tokens / request", 8192)}
      </div>
      <div className="grid2">
        <Field name="Task type" inferred={inferred("task")}>
          <Select
            value={line.task}
            onChange={(v) => edit("task", v as Line["task"])}
          >
            {Object.entries(tasks).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </Select>
        </Field>
        <Field name="Quality requirement" inferred={inferred("quality")}>
          <Select
            value={line.quality}
            onChange={(v) => edit("quality", v as Line["quality"])}
          >
            {Object.entries(qualities).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid2 ranges">
        {(["prefix", "batch"] as const).map((key) => (
          <label key={key}>
            <span>
              {key === "prefix" ? "Repeated input prefix" : "Can wait 24 hours"}{" "}
              {inferred(key) && <small>Inferred</small>}
              <b>{line[key]}%</b>
            </span>
            <input
              type="range"
              aria-label={
                key === "prefix" ? "Repeated input prefix" : "Can wait 24 hours"
              }
              min="0"
              max="100"
              value={line[key]}
              style={{
                background: `linear-gradient(to right,#477958 ${line[key]}%,#e4e9e3 ${line[key]}%)`,
              }}
              onChange={(e) => edit(key, Number(e.target.value))}
            />
            <small className="range-help">
              {key === "prefix"
                ? "Share of each prompt that stays the same and can qualify for prompt-caching savings."
                : "Share of work the provider may process later through batch pricing."}
            </small>
          </label>
        ))}
      </div>
    </div>
  );
}
export default function Builder() {
  const [state, setState] = useState(restore);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const [stored, setStored] = useState(true);
  const { lines, text, review, example, tab, commit } = state;
  const update = (patch: Partial<typeof state>) => {
    const s = { ...state, ...patch };
    setState(s);
    try {
      localStorage.setItem(storageKey, JSON.stringify(s));
      setStored(true);
    } catch {
      setStored(false);
    }
  };
  const valid = linesSchema.safeParse(
    lines.map((l) => Object.fromEntries(fields.map((k) => [k, l[k]]))),
  ).success;
  const visible = valid && !review && tab === "manual";
  const totals = visible ? lines.map((l) => charges(l, byId[l.model])) : [];
  const input = totals.reduce((n, l) => n + l.input, 0),
    output = totals.reduce((n, l) => n + l.output, 0);
  const preview = async () => {
    setBusy("report");
    setNotice("");
    try {
      const payload = { lines: publicLines(lines), committed: commit };
      if (standalone) {
        navigate(
          "/r/" +
            btoa(JSON.stringify(payload))
              .replaceAll("/", "_")
              .replaceAll("+", "-")
              .replaceAll("=", ""),
        );
        return;
      }
      const data = await request<{ id: string }>("/api/reports", payload);
      navigate("/r/" + data.id);
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy("");
    }
  };
  const parse = async () => {
    setBusy("intake");
    setNotice("");
    try {
      if (standalone)
        throw new Error(
          "AI intake is off in this browser-only edition. Use the manual form to generate your report.",
        );
      const data = await request<{ lines: ReviewedLine[] }>("/api/intake", {
        description: text,
      });
      update({ lines: data.lines, review: true, example: false, tab: "manual" });
      setNotice("");
    } catch (e) {
      update({ tab: "manual", review: false });
      setNotice((e as Error).message);
    } finally {
      setBusy("");
    }
  };
  return (
    <main className="wrap main">
      <Hero />
      <div className="studio">
        <section className="builder-area">
          <div className="section-head">
            <div className="title-icon">
              <SlidersHorizontal size={19} />
            </div>
            <h2>Workload builder</h2>
            <span className="saved">
              <Check size={13} />
              {stored ? "Saved locally" : "Storage unavailable"}
            </span>
          </div>
          <div className="builder-card">
            <p className="billing-note">
              Estimates metered LLM API costs, not fixed-price AI subscriptions.
            </p>
            <div className="tabs" aria-label="Input method">
              <button
                type="button"
                disabled={!!busy}
                aria-pressed={tab === "manual"}
                onClick={() => update({ tab: "manual" })}
              >
                <ListFilter size={16} />
                Manual input
              </button>
              <button
                type="button"
                disabled={!!busy}
                aria-pressed={tab === "ai"}
                onClick={() => update({ tab: "ai" })}
              >
                <Sparkles size={16} />
                Describe with AI
              </button>
            </div>
            {notice && <Notice>{notice}</Notice>}
            {review && tab === "manual" && (
              <div className="review-banner" role="alert">
                <b>
                  Review the extracted workload before calculating. Inferred values are highlighted and can be edited.
                </b>
              </div>
            )}
            {tab === "manual" ? (
              <form
                id="workload"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (review) {
                    update({ review: false });
                    setNotice("");
                  } else void preview();
                }}
              >
                {lines.map((l, i) => (
                  <Editor
                    key={i}
                    line={l}
                    index={i}
                    showExample={example}
                    change={(v) =>
                      update({ lines: lines.map((x, j) => (j === i ? v : x)) })
                    }
                    copy={
                      lines.length < 8
                        ? () =>
                            update({
                              lines: [
                                ...lines.slice(0, i + 1),
                                { ...l },
                                ...lines.slice(i + 1),
                              ],
                            })
                        : undefined
                    }
                    remove={
                      lines.length > 1
                        ? () =>
                            update({ lines: lines.filter((_, j) => i !== j) })
                        : undefined
                    }
                  />
                ))}
                {lines.length < 8 && (
                  <button
                    className="add-line"
                    type="button"
                    onClick={() => update({ lines: [...lines, { ...sample }] })}
                  >
                    <Plus size={16} /> Add workload
                  </button>
                )}
              </form>
            ) : (
              <div className="intake">
                <h3>Describe your workload</h3>
                <p>
                  Include the model, monthly volume, and what each job does. You
                  can edit every estimate.
                </p>
                <label className="sr" htmlFor="description">
                  Workload description
                </label>
                <textarea
                  id="description"
                  rows={6}
                  value={text}
                  maxLength={2000}
                  placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, with a long system prompt…"
                  onChange={(e) => update({ text: e.target.value })}
                />
                <div className="intake-actions">
                  <span>{text.length}/2,000</span>
                  <button
                    className="primary"
                    disabled={text.trim().length < 8 || !!busy}
                    onClick={parse}
                  >
                    <Sparkles size={15} />
                    {busy ? "Extracting…" : "Extract workload"}
                  </button>
                </div>
                <p className="fine">
                  Sent to OpenAI for extraction. Leave out secrets and personal
                  details.
                </p>
              </div>
            )}
          </div>
        </section>
        <aside>
          <div className="summary">
            <div className="summary-head">
              <div className="summary-icon">
                <ChartNoAxesColumnIncreasing size={18} />
              </div>
              <h2>Spend preview</h2>
              <span className="live">
                <i /> {visible ? "Live" : "Paused"}
              </span>
            </div>
            <div className="summary-body">
              <div className="caps">CURRENT MONTHLY COST</div>
              <div className="big-money">
                {visible ? money(input + output) : "—"}
                <small>/ mo</small>
              </div>
              <div className="spend-chart" aria-hidden="true">
                <i
                  style={{
                    width:
                      (visible && input + output > 0
                        ? (100 * input) / (input + output)
                        : 0) + "%",
                  }}
                />
              </div>
              <div className="legend">
                <span>
                  <i />
                  Input <b>{visible ? money(input) : "—"}</b>
                </span>
                <span>
                  <i />
                  Output <b>{visible ? money(output) : "—"}</b>
                </span>
              </div>
              <div className="summary-stat">
                <Layers3 />
                Workload lines<b>{lines.length}</b>
              </div>
              <div className="summary-stat">
                <Box />
                Monthly requests
                <b>
                  {visible
                    ? count(lines.reduce((n, l) => n + l.requests, 0))
                    : "—"}
                </b>
              </div>
            </div>
            <div className="summary-bottom">
              <button
                form="workload"
                type="submit"
                disabled={!!busy || tab === "ai"}
              >
                {review
                  ? "Confirm reviewed fields"
                  : busy === "report"
                    ? "Building report…"
                    : "Generate savings report"}
              </button>
            </div>
          </div>
          <label className="committed">
            <input
              type="checkbox"
              checked={commit}
              onChange={(e) => update({ commit: e.target.checked })}
            />{" "}
            Include Meterline’s 20% commitment
          </label>
        </aside>
      </div>
    </main>
  );
}
