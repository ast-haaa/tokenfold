import { createRoot } from "react-dom/client";
import { useState } from "react";
import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import {
  checked,
  models,
  providers,
  sources,
  tasks,
  tierNames,
  type Task,
} from "../shared/catalog.ts";
import { Footer, Header, Link, useRoute } from "./common.tsx";
import Builder from "./Builder.tsx";
import ReportPage from "./Report.tsx";
import "./style.css";

function Library() {
  const [query, setQuery] = useState(""),
    [provider, setProvider] = useState("All providers"),
    [task, setTask] = useState<Task>("chat");
  const rows = models.filter(
    (m) =>
      (provider === "All providers" || provider === m.provider) &&
      (m.name + " " + m.provider)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <main className="main wrap info">
      <div className="eyebrow">
        <BookOpen size={15} /> PRICING REFERENCE
      </div>
      <h1>
        Model <em>library.</em>
      </h1>
      <p>Published text token prices in USD per million. Checked {checked}.</p>
      <div className="panel">
        <div className="filters">
          <label className="field">
            <span>Search models</span>
            <div className="search">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Model or provider"
              />
            </div>
          </label>
          <label className="field">
            <span>Provider</span>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >
              {["All providers", ...providers].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Quality tier for</span>
            <select
              value={task}
              onChange={(e) => setTask(e.target.value as Task)}
            >
              {Object.entries(tasks).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Provider</th>
                <th>Input</th>
                <th>Output</th>
                <th>Cached read</th>
                <th>Quality tier</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id}>
                  <td>
                    <b>{m.name}</b>
                  </td>
                  <td>
                    <a
                      href={sources[m.provider]}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {m.provider} <ArrowUpRight size={12} />
                    </a>
                  </td>
                  <td>${m.input}</td>
                  <td>${m.output}</td>
                  <td>{m.read === null ? "—" : "$" + m.read}</td>
                  <td>{tierNames[m.tiers[task]]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p>No matching models. Try another name or provider.</p>
        )}
        <p className="fine">
          DeepSeek lists two distinct direct-API models at peak rates. Mistral
          Small 4 and Ministral 3B do not list cached input discounts. GPT-4o is
          included for existing workloads.
        </p>
      </div>
    </main>
  );
}
function Methodology() {
  return (
    <main className="wrap main info">
      <div className="eyebrow">
        <BookOpen size={15} /> CALCULATION GUIDE
      </div>
      <h1>
        Behind the <em>numbers.</em>
      </h1>
      <p>Each estimate follows the same reproducible calculation.</p>
      <section className="panel guide">
        {[
          [
            "Establish the baseline",
            "Requests × (input tokens × input price + output tokens × output price) ÷ one million. The baseline assumes standard, uncached text traffic. Include billed reasoning tokens in your output average. Tool fees, taxes, credits and regional premiums are outside this estimate.",
          ],
          [
            "Choose a model or split traffic",
            "We rank models by estimated serving cost after cache and batch eligibility, subject to a task-specific quality floor. Frontier keeps every request at the frontier tier. For other floors we also test keeping difficult requests on your current model and routing routine ones to a small model. The cheaper eligible plan wins.",
          ],
          [
            "Estimate prefix reuse",
            "We assume an 80% warm hit rate on the repeated prefix, capped to allow at least one cold write per traffic pool. The remainder uses the model’s write price. A prefix must meet the catalog threshold. Check hit rates in your own telemetry.",
          ],
          [
            "Apply batch pricing",
            "For the share of requests that can wait, providers that allow combined batch and prompt caching (Anthropic and Google Gemini) apply both cleanly without double-counting. OpenAI and Mistral select the cheaper of ordinary batch or cached online per deferred pool, and DeepSeek and Together AI text endpoints apply no batch discount.",
          ],
          [
            "Price the optional commitment",
            "A fictional Meterline agreement reduces the remaining bill by 20%. Enable it in the builder to include it in the headline. Your report always shows the dollar value separately.",
          ],
          [
            "Validate quality on your own examples",
            "Tiers translate provider guidance into a starting point for evaluation. Try representative prompts including your costliest failures, review blinded outputs, and check latency before changing production traffic.",
          ],
        ].map(([title, body], i) => (
          <article key={title}>
            <span className="line-number">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h2>{title}</h2>
              <p>{body}</p>
            </div>
          </article>
        ))}
        <Link href="/library">
          Browse provider prices <ArrowUpRight size={15} />
        </Link>
      </section>
    </main>
  );
}
function App() {
  const path = useRoute();
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Header path={path} />
      <div id="content">
        {path === "/library" ? (
          <Library />
        ) : path === "/methodology" ? (
          <Methodology />
        ) : path === "/example" ? (
          <ReportPage key="example" />
        ) : path.startsWith("/r/") ? (
          <ReportPage key={path} id={path.slice(3)} />
        ) : (
          <Builder />
        )}
      </div>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
