export const checked = '2026-12-16';
export const tasks = { chat: 'Chat assistant', extract: 'Classification / extraction', summary: 'Summarisation', code: 'Code generation', rag: 'RAG / Q&A', agent: 'Agentic / multi-step' } as const;
export type Task = keyof typeof tasks;
export const qualities = { frontier: 'Must stay frontier', balanced: 'Good enough is fine', economy: 'Cheapest that works' } as const;
export const tierNames = ['Unsupported', 'Economy', 'Balanced', 'Frontier'];
export const providers = ['OpenAI', 'Anthropic', 'Google', 'Mistral', 'DeepSeek', 'Together AI'] as const;
export type Provider = typeof providers[number];
export const sources: Record<Provider, string> = {
  OpenAI: 'https://developers.openai.com/api/docs/pricing',
  Anthropic: 'https://platform.claude.com/docs/en/about-claude/pricing',
  Google: 'https://aistudio.google.com/docs/pricing',
  Mistral: 'https://docs.mistral.ai/platform/pricing',
  DeepSeek: 'https://api-docs.deepseek.com/quick_start/pricing/',
  'Together AI': 'https://www.together.ai/pricing'
};
export interface Model {
  id: string; name: string; provider: Provider; input: number; output: number;
  read: number | null; write: number; minPrefix: number; batch: number;
  tiers: Record<Task, number>; tradeoff: string; small: boolean;
}
// Rates are USD per million text tokens. Model-specific evidence is in MODEL_TIERS.md.
function model(provider: Provider, id: string, name: string, input: number, output: number,
  read: number | null, write: number, minPrefix: number, batch: number, scores: string, tradeoff: string, small = false): Model {
  const [chat, extract, summary, code, rag, agent] = scores.split('').map(Number);
  return { provider, id, name, input, output, read, write, minPrefix, batch, tiers: { chat, extract, summary, code, rag, agent }, tradeoff, small };
}
export const models = [
  model('OpenAI','gpt-6.3-astra','GPT-6.3 Astra',8,40,.4,10,1024,.5,'333333','High headroom for difficult reasoning and tool use.'),
  model('OpenAI','gpt-6.2-sol','GPT-6.2 Sol',2,10,.1,2.5,1024,.5,'222322','Strong everyday coding at a lower rate than Astra.'),
  model('OpenAI','gpt-6-luna','GPT-6 Luna',.1,.5,.01,.125,1024,.5,'121111','Low-cost routine requests; evaluate edge cases.',true),
  model('OpenAI','gpt-4o','GPT-4o',2.5,10,.0+1.25,2.5,1024,.5,'222222','Legacy baseline; migrate existing traffic before retirement.'),
  model('OpenAI','gpt-5.4-mini','GPT-5.4 mini',.75,4.5,.075,.75,1024,.5,'222222','Compact coding and tool-use model.'),
  model('Anthropic','claude-fable-5-2','Claude Fable 5.2',8,40,.2,10,512,.5,'333333','Designed for long-horizon reasoning and agentic work.'),
  model('Anthropic','claude-sonnet-5-5','Claude Sonnet 5.5',2,10,.1,2.5,512,.5,'222322','General-purpose balance with strong coding capability.'),
  model('Anthropic','claude-haiku-5-5','Claude Haiku 5.5',.1,.5,.01,.125,512,.5,'121111','Classification and extraction specialist; check nuanced answers.',true),
  model('Google','gemini-4-carbon','Gemini 4 Carbon',4,20,.2,4,4096,.5,'333333','Highest Gemini reasoning headroom for complex inputs.'),
  model('Google','gemini-4-neon','Gemini 4 Neon',3,15,.15,3,4096,.5,'222322','Balances advanced reasoning and response time.'),
  model('Google','gemini-4-hydrogen','Gemini 4 Hydrogen',1.5,7.5,.075,1.5,4096,.5,'222222','Efficient Gemini 4 option for everyday workloads.',true),
  model('Mistral','mistral-large-4','Mistral Large 4',.7,2.1,.07,.7,1024,.5,'222323','Long-context coding and multi-step tool use.'),
  model('Mistral','mistral-small-4','Mistral Small 4',.15,.6,null,.15,0,.5,'222222','Compact hybrid reasoning; validate difficult edge cases.'),
  model('Mistral','ministral-3b','Ministral 3B',.1,.1,null,.1,0,.5,'111110','Small open-weight model suited to bounded tasks.',true),
  model('DeepSeek','deepseek-v4-pro','DeepSeek V4 Pro',1.32,3.96,.044,1.32,64,1,'222323','Reasoning-focused model at peak-hour rates.'),
  model('DeepSeek','deepseek-flash','DeepSeek V4.1 Flash',.3,1.2,.006,.3,64,1,'222222','Efficient generalist; estimate uses peak-hour rates.',true),
  model('Together AI','kimi-k3.1-pro','Kimi K3.1 Pro',2,10,.2,2,4096,1,'222333','Long-horizon tool use and document reasoning.'),
  model('Together AI','hosted-v4.1-flash','DeepSeek V4.1 Flash 1214',.24,.96,.0048,.24,4096,1,'222222','Hosted open weights with a distinct provider rate.'),
  model('Together AI','qwen3.5-9b','Qwen3.5 9B',.17,.25,null,.17,0,1,'121111','Small open-weight model; test long-form coherence.',true)
];
export const byId = Object.fromEntries(models.map(m => [m.id, m])) as Record<string, Model>;

