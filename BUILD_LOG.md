# Build log

The six-day window starts with the first actual commit on December 16, 2026. Hours below are estimates of active assistant-assisted work and exclude long gaps between sessions. Future entries are reserved for dated evidence.

## Day 1 — 2026-12-16

**Hours worked:** Approximately 0.5  
**Shipped today:** Initialized the repository, researched six providers, wrote the deterministic engine, built the editor and report pages, implemented PostgreSQL/D1 storage, recorded the walkthrough and pushed the first verified revision. Deployed a temporary Cloudflare Worker and verified report creation, PNG delivery and mobile Lighthouse.  
**Learned:** Provider aliases can point to the same model. DeepSeek has two distinct direct-API models. Separate real endpoints from aliases in the catalog.  
**Stuck on:** The original quota migration used a reserved SQL word. Fixed it and verified a concurrent reservation test. The preview subsequently expired, and no OpenAI or Resend credentials were available.  
**Tomorrow:** Publish the durable browser edition, document assumptions and complete reproducible launch evidence.

## Day 2 — 2026-12-17

**Hours worked:** Approximately 0.25 (initial Pages release) plus a subsequent audit/hardening session (unmeasured)  
**Shipped today:** Published the browser calculator on GitHub Pages, generated the pricing, tier and prompt references, documented acquisition economics and added provider-response fixtures. Subsequently completed a full security, pricing, and engine audit: verified all 20 model rates and caching/batch stacking rules against official provider documentation, corrected Mistral Small 4 / Ministral 3B uncached status, added OpenAI 128-token cache blocks, separated provider-specific Batch+Caching stacking without double-counting, upgraded daily AI spending controls to atomic microdollar reservations against the $5.00 UTC daily cap with post-usage reconciliation, hardened metadata escaping and Worker 404/error handling, updated MODEL_TIERS.md with public benchmark citations separated from engineering judgment, and expanded automated verification to 22 tests.  
**Learned:** Mistral's official pricing table omits cached input discounts (`—`) on Mistral Small 4 and Ministral 3B, while Anthropic and Google Gemini allow combining Batch and Prompt Caching whereas OpenAI prohibits stacking them. Also confirmed `String.prototype.replace` dollar-sign pitfalls and `.wrangler/` lint exclusions.  
**Stuck on:** Permanent backend hosting requires a connected account. Three real interviews and their resulting product changes require first-hand evidence, and live OpenAI/Resend API keys remain unconfigured for end-to-end provider smoke tests.  
**Tomorrow:** Verify any newly connected deployment and run a provider-backed intake and mail test if credentials are available.

## Day 3 — 2026-12-18

**Hours worked:** Pending  
**Shipped today:** Pending dated work.  
**Learned:** Pending.  
**Stuck on:** Pending.  
**Tomorrow:** Pending.

## Day 4 — 2026-12-19

**Hours worked:** Pending  
**Shipped today:** Pending dated work.  
**Learned:** Pending.  
**Stuck on:** Pending.  
**Tomorrow:** Pending.

## Day 5 — 2026-12-20

**Hours worked:** Pending  
**Shipped today:** Pending dated work.  
**Learned:** Pending.  
**Stuck on:** Pending.  
**Tomorrow:** Pending.

## Day 6 — 2026-12-21

**Hours worked:** Pending  
**Shipped today:** Pending dated work.  
**Learned:** Pending.  
**Stuck on:** Pending.  
**Tomorrow:** Pending.

