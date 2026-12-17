# Retrospective

## 1. The hardest bug and how it was found

The calculator initially compiled, yet the production process disappeared before Chrome could connect. The first visible symptom was a failed health request. A working build had already produced valid client assets, so changing the browser route would have been a poor first experiment. The process exit and the database error were the evidence that mattered. The error text was buried below a long line from the bundled PostgreSQL parser. Reading the tail exposed SQLSTATE 42601 and the actual statement that had failed.

The new quota table used the identifier “window” for an hourly or daily interval. PostgreSQL treats that word specially. The failure occurred during migration before the HTTP server began listening. I changed the column to “period” in both the table definition and conditional upsert. Restarting the same local database succeeded even after the first migration had partially run because the table creation statements were idempotent. The decisive check was twelve concurrent reservations against a limit of four on a genuine PGlite database. Exactly four succeeded and a subsequent period accepted another request. A unit test with a mocked database would have missed the startup failure altogether.

## 2. A decision that changed

The initial deployment path assumed a host could receive a PostgreSQL connection string as a private environment variable. That makes a Node application easy to move and lets the same SQL run locally and remotely. During deployment the owner chose to keep that credential local. This changed a real architectural constraint. Packaging credentials differently would still have violated the owner’s decision, and an ephemeral filesystem would lose the state behind a saved report.

The existing cost engine gave the project room to change course. It only needs structured workloads and a rate catalog. I kept it, the validators and the lead endpoint, added a Cloudflare D1 adapter, and moved only the runtime entry point and storage details. A subsequent external HTTP check created a report and fetched its social card from a public Worker. The temporary account still required an ownership claim to retain it. Its expiry motivated a second deployment target for the browser calculator. That edition can preserve the arithmetic and sharing experience on GitHub Pages while the full-stack deployment depends on a retained hosting account. The two editions are explicitly labelled in the README.

## 3. How the intake contract evolved

Consider the input “40k monthly support chats on GPT-4-class models and a nightly job tagging 200k tickets.” A response with one object has nowhere to put the second job. Even a list that correctly extracts both volumes could silently apply the first model to the second job, assume every chat can be batched, or present a token estimate as supplied fact. Those are examples of contract failures that can change the recommendation by hundreds of dollars.

The implemented contract requires a separate line per job and an inferred-field array per line. It treats the second model as uncertain unless the user explicitly says the jobs share it. The prompt identifies estimated repeated-prefix and deferrable-traffic percentages and explains how to preserve an explicit zero. The server separately validates numeric types, bounds, enumerations and unknown properties. The browser pauses arithmetic until review.

A provider-response fixture exercises that exact two-job description and a second test covers refusals and incomplete JSON. There was no configured live OpenAI key to run a controlled comparison of prompt versions, so these findings describe schema development and fixtures. Measuring extraction quality across authentic descriptions remains an open experiment, especially for mixed daily and monthly volumes.

## 4. How AI tools were used

OpenAI Codex implemented and edited the TypeScript application, used a browser automation library to exercise the interface, prepared the original illustration, looked up pricing and drafted the commercial analysis. That contribution includes the project’s retrospective. It would be misleading to present this as six days of independent work by a human engineer. The repository’s timestamps and the build log show the actual distribution of work.

Generated code was checked against independent observations wherever possible. TypeScript cannot prove that a SQL column name is legal. Codex wrote the faulty quota migration and the error only appeared when the server tried to create its tables. The fix was checked against PostgreSQL itself. Likewise, a successful HTTP response from a report route does not establish that a social crawler can render the link. The verification fetched report HTML, looked for Twitter metadata, and downloaded a PNG from the generated image URL.

Provider rates were checked against official sources. Task tiers, hit rates, acquisition funnels and margin assumptions remain judgments people should test. The model supplied no customer quotes or interview findings. The user must conduct genuine interviews before the submission can make any claim about customer discovery.

## 5. Self-rating

These scores evaluate the artifact as it stands, including work that a hiring reviewer cannot yet verify in the field.

- **Discipline, 4/10.** Meaningful commits, repeatable checks and a dated pricing catalog provide an audit trail, but the six-day exercise specifically rewards regularly distributed work and the available history does not meet its five-date threshold.
- **Code quality, 8/10.** Shared validation and deterministic pricing make the most important logic testable across deployment targets, with direct database tests covering atomic reservations and privacy boundaries, while changing catalog versions still deserves more migration testing.
- **Design sense, 8/10.** The editor keeps current spend visible, distinguishes inferred values and gives the report a shareable visual hierarchy, with independent mobile checks supporting the accessibility and performance choices.
- **Problem-solving, 8/10.** The migration diagnosis, rewrite of the hosting adapter and reproducible counter test each addressed a concrete observed failure while preserving the central user workflow.
- **Product thinking, 6/10.** The product acknowledges low savings and separates technical reductions from the commercial offer, but the commercial assumptions and quality recommendations still need interviews and real customer evaluations.
