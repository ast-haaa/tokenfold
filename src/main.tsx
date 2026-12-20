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
      </div>
    </main>
  );
}
function Methodology() {
  return (
    <main className="wrap main info">
      <h1>Calculation</h1>
      <section className="panel guide">
        {[
          [
            "Baseline",
            "Monthly requests × (input tokens × input price + output tokens × output price) ÷ one million.",
          ],
          [
            "Model selection",
            "The lowest-cost eligible model or split plan wins.",
          ],
          [
            "Caching",
            "The engine assumes an 80% warm-hit rate for qualifying repeated prefixes.",
          ],
          [
            "Batch",
            "Discounts apply only when a provider supports the traffic mode.",
          ],
          [
            "Commitment",
            "The optional 20% Meterline commitment is hypothetical and applied last.",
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
