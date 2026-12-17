# Task-specific model tiers

Use 0 for excluded, 1 for economy, 2 for balanced and 3 for frontier. The three user settings admit floors of 1, 2 and 3. For example, economy still excludes a model marked 0 for an agentic task. These ordinal scores are editorial judgments informed by the linked sources. They are neither measured pass rates nor guarantees.

| Provider / model | Chat | Extract | Summary | Code | RAG | Agent | Evidence and placement rationale |
|---|---:|---:|---:|---:|---:|---:|---|
| OpenAI / GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 | Flagship for the hardest projects. Broad frontier placement is a conservative candidate set for quality-sensitive evaluation. [Evidence](https://developers.openai.com/api/docs/models/gpt-6.3-astra) |
| OpenAI / GPT-6.2 Sol | 2 | 2 | 2 | 3 | 2 | 2 | Everyday production and coding guidance supports balanced general work and a coding shortlist. [Evidence](https://developers.openai.com/api/docs/models/gpt-6.2-sol) |
| OpenAI / GPT-6 Luna | 1 | 2 | 1 | 1 | 1 | 1 | Efficient model for high-volume workloads. Narrow classification gets the higher tier. [Evidence](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| OpenAI / GPT-4o | 2 | 2 | 2 | 2 | 2 | 2 | Legacy general-purpose baseline. The engine only offers it when a user already runs it. [Evidence](https://developers.openai.com/api/docs/models/gpt-4o) |
| OpenAI / GPT-5.4 mini | 2 | 2 | 2 | 2 | 2 | 2 | Provider specifically documents coding, computer use and subagents. Middle tier retains room for more demanding tasks. [Evidence](https://developers.openai.com/api/docs/models/gpt-5.4-mini) |
| Anthropic / Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 | Provider flags demanding reasoning and long-horizon agentic work. Frontier suitability for the simpler tasks is editorial extrapolation. [Evidence](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic / Claude Sonnet 5.5 | 2 | 2 | 2 | 3 | 2 | 2 | General intelligence and speed support balanced usage. Coding placement reflects the Sonnet family’s software engineering focus. [Evidence](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Anthropic / Claude Haiku 5.5 | 1 | 2 | 1 | 1 | 1 | 1 | Provider singles out high-volume extraction, routing and classification, so extraction gets a higher floor than agentic execution. [Evidence](https://platform.claude.com/docs/en/about-claude/pricing) |
| Google / Gemini 4 Carbon | 3 | 3 | 3 | 3 | 3 | 3 | Advanced scientific reasoning, factual precision and long-horizon agents support the frontier shortlist. [Evidence](https://aistudio.google.com/models/carbon) |
| Google / Gemini 4 Neon | 2 | 2 | 2 | 3 | 2 | 2 | Advanced coding and multimodal reasoning support coding headroom and balanced general tasks. [Evidence](https://aistudio.google.com/docs/models/gemini-4-neon) |
| Google / Gemini 4 Hydrogen | 2 | 2 | 2 | 2 | 2 | 2 | Efficient everyday coding and agent workloads support balanced scores across the supported text tasks. [Evidence](https://aistudio.google.com/docs/models/gemini-4-hydrogen) |
| Google / Gemini 3.5 Flash-Lite | 1 | 2 | 1 | 1 | 1 | 1 | Google describes simple data processing and high-throughput use. Fixed-schema extraction receives the strongest rating. [Evidence](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) |
| Mistral / Mistral Large 4 | 2 | 2 | 2 | 3 | 2 | 3 | Provider highlights agentic capabilities and coding performance. General tasks retain balanced ratings pending task-specific evals. [Evidence](https://docs.mistral.ai/models/mistral-large-4-0) |
| Mistral / Mistral Small 4 | 2 | 2 | 2 | 2 | 2 | 2 | Combines instruct, reasoning and coding in a compact model. Middle-tier placement reflects that breadth. [Evidence](https://docs.mistral.ai/models/mistral-small-4-0-26-03) |
| Mistral / Ministral 3B | 1 | 1 | 1 | 1 | 1 | 0 | Smallest Ministral variant. Use bounded tasks as candidates and exclude autonomous multi-step work from the shortlist. [Evidence](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek / DeepSeek V4 Pro | 2 | 2 | 2 | 3 | 2 | 3 | Pro reasoning and agentic coding evidence supports the top coding and agent shortlist. Other tasks use the middle floor. [Evidence](https://api-docs.deepseek.com/updates/) |
| DeepSeek / DeepSeek V4.1 Flash | 2 | 2 | 2 | 2 | 2 | 2 | The December 14 update reports Terminal Bench and long-horizon improvements. Medium tier recognises broad capability without assuming equivalence on user data. [Evidence](https://api-docs.deepseek.com/updates/) |
| Together AI / Kimi K3.1 Pro | 2 | 2 | 2 | 3 | 3 | 3 | Document QA results and agentic coding guidance support high retrieval, coding and agent tiers. [Evidence](https://www.together.ai/models/kimi-k3-1-pro) |
| Together AI / DeepSeek V4.1 Flash 1214 | 2 | 2 | 2 | 2 | 2 | 2 | Same dated Flash model family at a different endpoint. Hosted settings can change latency and effective accuracy. [Evidence](https://api-docs.deepseek.com/updates/) |
| Together AI / Qwen3.5 9B | 1 | 2 | 1 | 1 | 1 | 1 | Compact hosted model. Bounded extraction is a stronger fit than nuanced dialogue or complex tool execution. [Evidence](https://www.together.ai/models/qwen3-5-9b) |

The least directly evidenced tasks are summarisation and conversational tone. General-purpose instruction following is a proxy. Structured output support constrains syntax and still requires a semantic test. Compare quality on held-out requests from each actual workload before switching. A split plan only uses the relaxed tier for traffic the team can deterministically recognise as easy. Review routing precision in production.

Task column order: Chat assistant, Classification / extraction, Summarisation, Code generation, RAG / Q&A, Agentic / multi-step.
