export const checked = "2026-12-17";
export type BatchCacheMode = "none" | "multiplicative" | "standard_read";
export const tasks = {
  chat: "Chat assistant",
  extract: "Classification / extraction",
  summary: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agent: "Agentic / multi-step",
} as const;
export type Task = keyof typeof tasks;
export const qualities = {
  frontier: "Must stay frontier",
  balanced: "Good enough is fine",
  economy: "Cheapest that works",
} as const;
export const tierNames = ["Unsupported", "Economy", "Balanced", "Frontier"];
export const providers = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Together AI",
] as const;
export type Provider = (typeof providers)[number];
export const sources: Record<Provider, string> = {
  OpenAI: "https://developers.openai.com/api/docs/pricing",
  Anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  Google: "https://aistudio.google.com/docs/pricing",
  Mistral: "https://docs.mistral.ai/inference/pricing",
  DeepSeek: "https://api-docs.deepseek.com/quick_start/pricing/",
  "Together AI": "https://www.together.ai/pricing",
};
export interface Model {
  id: string;
  name: string;
  provider: Provider;
  input: number;
  output: number;
  read: number | null;
  write: number;
  minPrefix: number;
  cacheBlock: number;
  batch: number;
  batchCacheMode: BatchCacheMode;
  tiers: Record<Task, number>;
  tradeoff: string;
  small: boolean;
}
// Rates are USD per million text tokens. Model-specific evidence is in MODEL_TIERS.md.
function model(
  provider: Provider,
  id: string,
  name: string,
  input: number,
  output: number,
  read: number | null,
  write: number,
  minPrefix: number,
  batch: number,
  scores: string,
  tradeoff: string,
  small = false,
  batchCacheMode?: BatchCacheMode,
  cacheBlock?: number,
): Model {
  const [chat, extract, summary, code, rag, agent] = scores
    .split("")
    .map(Number);
  const defaultMode: BatchCacheMode =
    provider === "Anthropic" || provider === "Google"
      ? "multiplicative"
      : "none";
  const defaultBlock =
    provider === "OpenAI"
      ? 128
      : provider === "Mistral" || provider === "DeepSeek"
        ? 64
        : 1;
  return {
    provider,
    id,
    name,
    input,
    output,
    read,
    write,
    minPrefix,
    cacheBlock: cacheBlock ?? defaultBlock,
    batch,
    batchCacheMode: batchCacheMode ?? defaultMode,
    tiers: { chat, extract, summary, code, rag, agent },
    tradeoff,
    small,
  };
}
export const models = [
  model(
    "OpenAI",
    "gpt-6.3-astra",
    "GPT-6.3 Astra",
    8,
    40,
    0.4,
    10,
    1024,
    0.5,
    "333333",
    "High headroom for difficult reasoning and tool use.",
  ),
  model(
    "OpenAI",
    "gpt-6.2-sol",
    "GPT-6.2 Sol",
    2,
    10,
    0.1,
    2.5,
    1024,
    0.5,
    "222322",
    "Strong everyday coding at a lower rate than Astra.",
  ),
  model(
    "OpenAI",
    "gpt-6-luna",
    "GPT-6 Luna",
    0.1,
    0.5,
    0.01,
    0.125,
    1024,
    0.5,
    "121111",
    "Low-cost routine requests; evaluate edge cases.",
    true,
  ),
  model(
    "OpenAI",
    "gpt-4o",
    "GPT-4o",
    2.5,
    10,
    1.25,
    2.5,
    1024,
    0.5,
    "222222",
    "Legacy baseline; migrate existing traffic before retirement.",
  ),
  model(
    "OpenAI",
    "gpt-5.4-mini",
    "GPT-5.4 mini",
    0.75,
    4.5,
    0.075,
    0.75,
    1024,
    0.5,
    "222222",
    "Compact coding and tool-use model.",
  ),
  model(
    "Anthropic",
    "claude-fable-5-2",
    "Claude Fable 5.2",
    8,
    40,
    0.2,
    10,
    512,
    0.5,
    "333333",
    "Designed for long-horizon reasoning and agentic work.",
  ),
  model(
    "Anthropic",
    "claude-sonnet-5-5",
    "Claude Sonnet 5.5",
    2,
    10,
    0.1,
    2.5,
    512,
    0.5,
    "222322",
    "General-purpose balance with strong coding capability.",
  ),
  model(
    "Anthropic",
    "claude-haiku-5-5",
    "Claude Haiku 5.5",
    0.1,
    0.5,
    0.01,
    0.125,
    512,
    0.5,
    "121111",
    "Classification and extraction specialist; check nuanced answers.",
    true,
  ),
  model(
    "Google",
    "gemini-4-carbon",
    "Gemini 4 Carbon",
    4,
    20,
    0.2,
    4,
    4096,
    0.5,
    "333333",
    "Highest Gemini reasoning headroom for complex inputs.",
  ),
  model(
    "Google",
    "gemini-4-neon",
    "Gemini 4 Neon",
    3,
    15,
    0.15,
    3,
    4096,
    0.5,
    "222322",
    "Balances advanced reasoning and response time.",
  ),
  model(
    "Google",
    "gemini-4-hydrogen",
    "Gemini 4 Hydrogen",
    1.5,
    7.5,
    0.075,
    1.5,
    4096,
    0.5,
    "222222",
    "Efficient Gemini 4 option for everyday workloads.",
    false,
  ),
  model(
    "Google",
    "gemini-3.5-flash-lite",
    "Gemini 3.5 Flash-Lite",
    0.3,
    2.5,
    0.03,
    0.3,
    4096,
    0.5,
    "121111",
    "High-volume classification and translation; assumes implicit caching.",
    true,
    "standard_read",
  ),
  model(
    "Mistral",
    "mistral-large-4",
    "Mistral Large 4",
    0.7,
    2.1,
    0.07,
    0.7,
    64,
    0.5,
    "222323",
    "Long-context coding and multi-step tool use.",
  ),
  model(
    "Mistral",
    "mistral-small-4",
    "Mistral Small 4",
    0.15,
    0.6,
    null,
    0.15,
    0,
    0.5,
    "222222",
    "Compact hybrid reasoning; cached input rate not listed by Mistral.",
  ),
  model(
    "Mistral",
    "ministral-3b",
    "Ministral 3B",
    0.1,
    0.1,
    null,
    0.1,
    0,
    0.5,
    "111110",
    "Small open-weight model suited to bounded tasks; no listed cache tier.",
    true,
  ),
  model(
    "DeepSeek",
    "deepseek-v4-pro",
    "DeepSeek V4 Pro",
    1.32,
    3.96,
    0.044,
    1.32,
    64,
    1,
    "222323",
    "Reasoning-focused model at peak-hour rates.",
  ),
  model(
    "DeepSeek",
    "deepseek-flash",
    "DeepSeek V4.1 Flash",
    0.3,
    1.2,
    0.006,
    0.3,
    64,
    1,
    "222222",
    "Efficient generalist; estimate uses peak-hour rates.",
    true,
  ),
  model(
    "Together AI",
    "kimi-k3.1-pro",
    "Kimi K3.1 Pro",
    2,
    10,
    0.2,
    2,
    4096,
    1,
    "222333",
    "Long-horizon tool use and document reasoning.",
  ),
  model(
    "Together AI",
    "hosted-v4.1-flash",
    "DeepSeek V4.1 Flash 1214",
    0.24,
    0.96,
    0.0048,
    0.24,
    4096,
    1,
    "222222",
    "Hosted open weights with a distinct provider rate.",
  ),
];
export const byId = Object.fromEntries(models.map((m) => [m.id, m])) as Record<
  string,
  Model
>;
