import { models, byId, type Model, type Task } from "./catalog.ts";
import { linesSchema, type Line } from "./schema.ts";

export const routing: Record<Task, [number, string]> = {
  chat: [0.25, "routine greetings and status lookups"],
  extract: [0.4, "well-formed records in a fixed schema"],
  summary: [0.25, "short, regularly structured documents"],
  code: [0.1, "boilerplate edits"],
  rag: [0.2, "single-passage lookups"],
  agent: [0.1, "simple routing steps"],
};
export const leverNames = {
  downgrade: "Model selection",
  routing: "Easy-request routing",
  caching: "Prompt caching",
  batch: "Batch processing",
  commitment: "Committed capacity",
};
export type Lever = keyof typeof leverNames;
export function charges(line: Line, m: Model, share = 1) {
  const n = line.requests * share;
  const input = (n * line.input * m.input) / 1e6;
  const output = (n * line.output * m.output) / 1e6;
  const list = input + output;
  const block = m.provider === "Mistral" || m.provider === "DeepSeek" ? 64 : 1;
  const prefix = Math.floor((line.input * line.prefix) / (100 * block)) * block;
  const hit = Math.min(0.8, Math.max(0, 1 - 1 / Math.max(1, n)));
  const cachedRate =
    m.read === null ? m.input : hit * m.read + (1 - hit) * m.write;
  const caching =
    prefix >= m.minPrefix
      ? (Math.max(0, m.input - cachedRate) * n * prefix) / 1e6
      : 0;
  // A deferred request uses the cheaper of cached online traffic and ordinary batch.
  const batch =
    (Math.max(0, list - caching - list * m.batch) * line.batch) / 100;
  return { input, output, list, caching, batch, net: list - caching - batch };
}
export function evaluate(line: Line, committed = false) {
  const current = byId[line.model];
  const baseline = charges(line, current);
  const floor = { frontier: 3, balanced: 2, economy: 1 }[line.quality];
  const pool = models.filter(
    (m) =>
      m.tiers[line.task] >= floor && (m.id !== "gpt-4o" || m.id === line.model),
  );
  const options = pool
    .map((m) => ({
      model: m.id,
      tier: m.tiers[line.task],
      ...charges(line, m),
    }))
    .sort(
      (a, b) =>
        a.net - b.net ||
        Number(b.model === current.id) - Number(a.model === current.id) ||
        a.model.localeCompare(b.model),
    );
  const best = options[0];
  let selected = best.model;
  let parts = [charges(line, byId[selected])];
  let share = 0;
  if (floor < 3 && current.tiers[line.task] >= floor) {
    const fraction = routing[line.task][0];
    const hard = charges(line, current, 1 - fraction);
    const easy = models
      .filter((m) => m.small && m.id !== current.id && m.tiers[line.task] >= 1)
      .map((m) => ({ id: m.id, cost: charges(line, m, fraction) }))
      .sort((a, b) => a.cost.net - b.cost.net)[0];
    if (easy && hard.net + easy.cost.net < best.net - 1e-9) {
      selected = easy.id;
      share = fraction;
      parts = [hard, easy.cost];
    }
  }
  const total = (key: "list" | "caching" | "batch" | "net") =>
    parts.reduce((sum, p) => sum + p[key], 0);
  const selection = baseline.list - total("list");
  const levers = {
    downgrade: share ? 0 : selection,
    routing: share ? selection : 0,
    caching: total("caching"),
    batch: total("batch"),
    commitment: committed ? total("net") * 0.2 : 0,
  };
  const optimized = total("net") - levers.commitment;
  return {
    line,
    selected,
    share,
    current: baseline.list,
    optimized,
    savings: baseline.list - optimized,
    levers,
    options: options.slice(0, 3),
  };
}
export function calculate(input: Line[], committed = false) {
  const lines = linesSchema
    .parse(input)
    .map((line) => evaluate(line, committed));
  const current = lines.reduce((s, l) => s + l.current, 0);
  const optimized = lines.reduce((s, l) => s + l.optimized, 0);
  const levers = Object.fromEntries(
    Object.keys(leverNames).map((key) => [
      key,
      lines.reduce((s, l) => s + l.levers[key as Lever], 0),
    ]),
  ) as Record<Lever, number>;
  return {
    version: 1,
    committed,
    lines,
    current,
    optimized,
    monthly: current - optimized,
    annual: 12 * (current - optimized),
    levers,
    commitmentOpportunity: lines.reduce(
      (s, l) => s + (committed ? l.levers.commitment : l.optimized * 0.2),
      0,
    ),
  };
}
export type Report = ReturnType<typeof calculate>;
