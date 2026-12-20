import {
  checked,
  models,
  byId,
  type Model,
  type Provider,
  type Task,
} from "./catalog.ts";
import { linesSchema, type Line } from "./schema.ts";
export interface ReportModelMeta {
  name: string;
  provider: Provider;
  input: number;
  output: number;
  tradeoff: string;
}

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
  if (
    !Number.isFinite(line.requests) ||
    !Number.isFinite(line.input) ||
    !Number.isFinite(line.output) ||
    !Number.isFinite(line.prefix) ||
    !Number.isFinite(line.batch) ||
    !Number.isFinite(share) ||
    line.requests < 0 ||
    line.input < 0 ||
    line.output < 0 ||
    line.prefix < 0 ||
    line.prefix > 100 ||
    line.batch < 0 ||
    line.batch > 100 ||
    share < 0 ||
    share > 1
  ) {
    throw new Error("Invalid workload numeric values");
  }
  const n = line.requests * share;
  const input = (n * line.input * m.input) / 1e6;
  const output = (n * line.output * m.output) / 1e6;
  const list = input + output;
  if (n === 0 || list === 0) {
    return { input, output, list, caching: 0, batch: 0, net: list };
  }
  const block = Math.max(1, m.cacheBlock);
  const prefix = Math.floor((line.input * line.prefix) / (100 * block)) * block;
  const cacheEligible = m.read !== null && prefix >= m.minPrefix && prefix > 0;
  const warmHit = (count: number) =>
    count <= 1 ? 0 : Math.min(0.8, Math.max(0, 1 - 1 / count));
  const onlineCaching = (count: number) => {
    if (!cacheEligible || count <= 0) return 0;
    const hit = warmHit(count);
    const cachedRate = hit * m.read! + (1 - hit) * m.write;
    return (Math.max(0, m.input - cachedRate) * count * prefix) / 1e6;
  };

  // Models without a batch discount keep all traffic in a single synchronous pool.
  if (m.batch >= 1 || line.batch === 0) {
    const caching = onlineCaching(n);
    return { input, output, list, caching, batch: 0, net: list - caching };
  }

  const batchFrac = line.batch / 100;
  const syncFrac = 1 - batchFrac;
  const nSync = n * syncFrac;
  const nBatch = n * batchFrac;
  const batchList = list * batchFrac;

  if (m.batchCacheMode === "multiplicative") {
    const syncCaching = onlineCaching(nSync);
    const batchCaching = onlineCaching(nBatch);
    const caching = syncCaching + batchCaching;
    const batch = (batchList - batchCaching) * (1 - m.batch);
    return { input, output, list, caching, batch, net: list - caching - batch };
  }

  if (m.batchCacheMode === "standard_read") {
    const syncCaching = onlineCaching(nSync);
    let batchCaching = 0;
    if (cacheEligible && nBatch > 0) {
      const hit = warmHit(nBatch);
      const batchInputRate = m.input * m.batch;
      const batchWriteRate = m.write * m.batch;
      const batchReadRate = Math.min(batchInputRate, m.read!);
      const batchCachedRate = hit * batchReadRate + (1 - hit) * batchWriteRate;
      batchCaching =
        (Math.max(0, batchInputRate - batchCachedRate) * nBatch * prefix) / 1e6;
    }
    const caching = syncCaching + batchCaching;
    const batch = batchList * (1 - m.batch);
    return { input, output, list, caching, batch, net: list - caching - batch };
  }

  // Non-stacking providers choose the cheaper execution path per deferrable pool
  // so no deferred request is double-counted under both caching and batch.
  const batchOnlyNet = batchList * m.batch;
  const deferredOnlineCaching = onlineCaching(nBatch);
  const cacheOnlyNet = batchList - deferredOnlineCaching;
  if (batchOnlyNet < cacheOnlyNet - 1e-12) {
    const caching = onlineCaching(nSync);
    const batch = batchList - batchOnlyNet;
    return { input, output, list, caching, batch, net: list - caching - batch };
  }
  const caching = onlineCaching(n);
  return { input, output, list, caching, batch: 0, net: list - caching };
}
export function evaluate(line: Line, committed = false) {
  const current = byId[line.model];
  if (!current) throw new Error("Unknown model: " + line.model);
  const baseline = charges(line, current);
  const floor = { frontier: 3, balanced: 2, economy: 1 }[line.quality];
  const pool = models.filter(
    (m) =>
      m.tiers[line.task] >= floor && (m.id !== "gpt-4o" || m.id === line.model),
  );
  if (!pool.length) {
    throw new Error("No eligible model satisfies the requested quality tier");
  }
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
  const currentOption = options.find((o) => o.model === current.id);
  const best =
    currentOption && currentOption.net - options[0].net <= 1e-9
      ? currentOption
      : options[0];
  let selected = best.model;
  let parts = [charges(line, byId[selected])];
  let share = 0;
  const fraction = routing[line.task][0];
  if (
    floor < 3 &&
    current.tiers[line.task] >= floor &&
    line.requests * fraction >= 1
  ) {
    const hard = charges(line, current, 1 - fraction);
    const easy = models
      .filter((m) => m.small && m.id !== current.id && m.tiers[line.task] >= 1)
      .map((m) => ({
        id: m.id,
        tier: m.tiers[line.task],
        cost: charges(line, m, fraction),
      }))
      .sort(
        (a, b) =>
          a.cost.net - b.cost.net ||
          b.tier - a.tier ||
          a.id.localeCompare(b.id),
      )[0];
    if (easy && hard.net + easy.cost.net < best.net - 1e-9) {
      selected = easy.id;
      share = fraction;
      parts = [hard, easy.cost];
    }
  }
  const total = (key: "list" | "caching" | "batch" | "net") =>
    parts.reduce((sum, p) => sum + p[key], 0);
  if (
    current.tiers[line.task] >= floor &&
    baseline.net <= total("net") - 1e-9
  ) {
    selected = current.id;
    share = 0;
    parts = [baseline];
  }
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
  const technicalOptimized = lines.reduce(
    (s, l) => s + l.optimized + l.levers.commitment,
    0,
  );
  const optimized = lines.reduce((s, l) => s + l.optimized, 0);
  const levers = Object.fromEntries(
    Object.keys(leverNames).map((key) => [
      key,
      lines.reduce((s, l) => s + l.levers[key as Lever], 0),
    ]),
  ) as Record<Lever, number>;
  const referencedIds = new Set<string>();
  for (const line of lines) {
    referencedIds.add(line.line.model);
    referencedIds.add(line.selected);
    for (const option of line.options) referencedIds.add(option.model);
  }
  const modelMeta = Object.fromEntries(
    [...referencedIds].map((id) => {
      const m = byId[id];
      return [
        id,
        {
          name: m.name,
          provider: m.provider,
          input: m.input,
          output: m.output,
          tradeoff: m.tradeoff,
        },
      ];
    }),
  ) as Record<string, ReportModelMeta>;
  return {
    version: 1,
    catalogVersion: checked,
    models: modelMeta,
    committed,
    lines,
    current,
    technicalOptimized,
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
