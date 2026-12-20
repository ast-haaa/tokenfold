# Model tiers

This document explains the quality assumptions used by TokenFold. It does not claim that a lower-cost model has the same measured quality as a flagship model.

The catalog contains 19 models across six provider categories:

- OpenAI: 5 models
- Anthropic: 3 models
- Google: 4 models
- Mistral: 3 models
- DeepSeek: 2 models
- Hosted open-weight models on Together AI: 2 models

## Classification scale

| Tier | Meaning |
|---|---|
| 3 — Flagship | Suitable for difficult reasoning and quality-sensitive work, subject to a workload-specific evaluation |
| 2 — Mid-tier | Suitable for balanced everyday use, including customer support and general coding |
| 1 — Small/economy | Suitable for bounded, high-volume or extraction-oriented work |
| 0 — Excluded | Not assigned to the task in the current catalog |

The user-facing floors are:

- Economy: at least tier 1
- Balanced: at least tier 2
- Frontier: tier 3

The deterministic engine first filters the catalog to models that meet the selected floor for the current task. It then ranks those complete configurations by effective monthly cost, including prompt caching and batch eligibility. For non-frontier workloads, it may compare a full model switch with a split in which easy requests use a small model and difficult requests remain on the current model. The current model is retained if it already meets the floor and is not more expensive.

This is a cost recommendation, not a quality guarantee. A tier is an engineering judgment based on documented capabilities and general model positioning. Cheaper models can be appropriate for bounded work, but not automatically equivalent for every prompt.

## Catalog matrix

The task columns use the catalog's exact values: Chat, Extract, Summary, Code, RAG and Agent. “Chat” includes general customer-support workloads. “Extract” includes classification and structured extraction.

| Provider | Exact catalog identifier | Class | Chat | Extract | Summary | Code | RAG | Agent |
|---|---|---|---:|---:|---:|---:|---:|---:|
| OpenAI | `gpt-6.3-astra` | Flagship | 3 | 3 | 3 | 3 | 3 | 3 |
| OpenAI | `gpt-6.2-sol` | Mid-tier | 2 | 2 | 2 | 3 | 2 | 2 |
| OpenAI | `gpt-6-luna` | Small/economy | 1 | 2 | 1 | 1 | 1 | 1 |
| OpenAI | `gpt-4o` | Mid-tier legacy baseline | 2 | 2 | 2 | 2 | 2 | 2 |
| OpenAI | `gpt-5.4-mini` | Mid-tier | 2 | 2 | 2 | 2 | 2 | 2 |
| Anthropic | `claude-fable-5-2` | Flagship | 3 | 3 | 3 | 3 | 3 | 3 |
| Anthropic | `claude-sonnet-5-5` | Mid-tier | 2 | 2 | 2 | 3 | 2 | 2 |
| Anthropic | `claude-haiku-5-5` | Small/economy | 1 | 2 | 1 | 1 | 1 | 1 |
| Google | `gemini-4-carbon` | Flagship | 3 | 3 | 3 | 3 | 3 | 3 |
| Google | `gemini-4-neon` | Mid-tier/advanced | 2 | 2 | 2 | 3 | 2 | 2 |
| Google | `gemini-4-hydrogen` | Mid-tier | 2 | 2 | 2 | 2 | 2 | 2 |
| Google | `gemini-3.5-flash-lite` | Small/economy | 1 | 2 | 1 | 1 | 1 | 1 |
| Mistral | `mistral-large-4` | Mid-tier | 2 | 2 | 2 | 3 | 2 | 3 |
| Mistral | `mistral-small-4` | Mid-tier | 2 | 2 | 2 | 2 | 2 | 2 |
| Mistral | `ministral-3b` | Small/economy | 1 | 1 | 1 | 1 | 1 | 0 |
| DeepSeek | `deepseek-v4-pro` | Mid-tier | 2 | 2 | 2 | 3 | 2 | 3 |
| DeepSeek | `deepseek-flash` | Mid-tier | 2 | 2 | 2 | 2 | 2 | 2 |
| Together AI | `kimi-k3.1-pro` | Mid-tier | 2 | 2 | 2 | 3 | 3 | 3 |
| Together AI | `hosted-v4.1-flash` | Mid-tier | 2 | 2 | 2 | 2 | 2 | 2 |

## Provider and documented capability reasoning

### OpenAI

- **GPT-6.3 Astra**: The official model overview identifies Astra as the flagship model for complex reasoning and coding. TokenFold marks it tier 3 for all tasks.
- **GPT-6.2 Sol**: The official overview describes Sol as a go-to model for everyday work, coding and agents at a lower cost than Astra. It is tier 3 for code and tier 2 elsewhere.
- **GPT-6 Luna**: The official overview describes Luna as the most efficient model for focused, high-volume tasks. It is tier 2 only for fixed-schema extraction and tier 1 elsewhere.
- **GPT-4o**: This remains a tier-2 legacy baseline only for workloads that explicitly select it. The catalog excludes it from unrelated recommendations unless the workload already uses GPT-4o.
- **GPT-5.4 mini**: Official documentation describes strong coding, computer-use and subagent capability. TokenFold assigns a balanced tier across the matrix.

Official sources: [OpenAI models](https://developers.openai.com/api/docs/models) and [GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini).

### Anthropic

- **Claude Fable 5.2**: Anthropic describes Fable for demanding reasoning and long-horizon agentic work. TokenFold marks it tier 3 across tasks.
- **Claude Sonnet 5.5**: Anthropic positions Sonnet for a strong balance of speed and intelligence. It is tier 3 for coding and tier 2 for general chat, extraction, summary, RAG and agents.
- **Claude Haiku 5.5**: Anthropic positions Haiku for high-volume, latency-sensitive classification, extraction and routing. It is tier 2 for bounded extraction and tier 1 elsewhere.

Official sources: [Claude models overview](https://platform.claude.com/docs/en/about-claude/models/overview) and [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing).

### Google

- **Gemini 4 Carbon**: Official documentation describes Carbon as Google's strongest model for complex software engineering, knowledge work, science and complex reasoning. TokenFold marks it tier 3 across the matrix.
- **Gemini 4 Neon**: Official documentation positions Neon for frontier-level, fast task completion across complex software engineering and knowledge work. It is tier 3 for code and tier 2 elsewhere.
- **Gemini 4 Hydrogen**: Official documentation describes Hydrogen as a fast, efficient option for everyday coding and agentic workflows. TokenFold assigns tier 2 across tasks.
- **Gemini 3.5 Flash-Lite**: Official documentation describes it as a low-latency, high-throughput model for document parsing and data extraction. It is tier 2 for fixed-schema extraction and tier 1 elsewhere.

Official sources: [Gemini models](https://aistudio.google.com/docs/models), [Gemini 4 Neon](https://aistudio.google.com/docs/models/gemini-4-neon), [Gemini 4 Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen), and [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite).

### Mistral

- **Mistral Large 4**: Official model documentation and the provider catalog support a stronger role in coding and long-context agent work. It is tier 3 for code and agents and tier 2 elsewhere.
- **Mistral Small 4**: This is placed at tier 2 across tasks as a balanced general model. It is not given a specific cache discount in the cost engine.
- **Ministral 3B**: Official documentation positions this as a small model for bounded workloads. It is tier 1 for bounded tasks and excluded from the agent tier.

Official sources: [Mistral model directory](https://docs.mistral.ai/models) and [Mistral Large 4](https://docs.mistral.ai/models/mistral-large-4-0).

### DeepSeek

- **DeepSeek V4 Pro**: The official model page describes tool use, JSON output and coding support. The catalog assigns tier 3 to code and agents and tier 2 to general text tasks.
- **DeepSeek V4.1 Flash**: The official API identifies `deepseek-flash` as the Flash 1214 API model. It is a mid-tier balanced entry in the cost engine, not a separate quality guarantee.

Official source: [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/).

### Hosted open-weight models

- **Kimi K3.1 Pro**: Together AI lists Kimi K3.1 Pro as a serverless text model. The catalog assigns tier 3 to code, RAG and agents, and tier 2 to chat, extraction and summary.
- **DeepSeek V4.1 Flash 1214**: Together AI exposes this as a hosted serverless model. The catalog assigns tier 2 across all tasks and adds no hosted-model-specific quality claim.

Official sources: [Together AI pricing](https://www.together.ai/pricing), [Kimi K3.1 Pro](https://www.together.ai/models/kimi-k3-1-pro), and [DeepSeek V4.1 Flash 1214](https://www.together.ai/models/deepseek-v4-1-flash-1214).

## Task guidance

- **Customer support and chat:** Mid-tier or higher is usually safer for open-ended conversations. Economy models may suit predictable greetings or single-passage questions.
- **Classification and extraction:** Small models can be suitable for fixed schemas and bounded fields, but should be checked for malformed outputs and edge cases.
- **Summarization:** Balanced models are the default heuristic. Frontier models may be appropriate for long, inconsistent or high-risk source material.
- **Coding:** Tier 3 is assigned to documented coding-oriented placements. Held-out tests should cover the language, repository style and failure handling.
- **RAG and agent workflows:** RAG suitability depends on retrieval quality, while agent suitability depends on tool use and multi-step recovery. A tier alone does not verify either.

## Quality trade-offs and limitations

A tier matrix cannot replace workload evaluation. The catalog assignments are heuristic judgments, not benchmark claims or guaranteed production quality. Results may vary by prompt, language, document length, output format and safety requirements.

For a switch to be recommended, the engine filters by the selected task floor, compares effective cost and avoids replacing a current model that already meets the floor when the technical cost would increase. A user should run held-out prompts and representative edge cases before migrating production traffic. Cheaper models can reduce cost but may increase retries, correction work or accuracy risk.

## Benchmark sources

The document does not reproduce individual benchmark scores. Where relevant, task suitability can be checked against:

- [SWE-bench](https://www.swebench.com/) for software-engineering patch quality.
- [Terminal-Bench](https://www.tbench.ai/) for agentic and terminal workflows.
- [LiveCodeBench](https://livecodebench.github.io/) for code generation over time.
- [GPQA](https://github.com/idavidrein/gpqa) for challenging domain reasoning.
- Provider model pages and model cards linked above for documented capabilities and intended use.

Benchmarks should be treated as additional evidence, not as proof that a model will meet every enterprise workload's quality requirements.
