import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  LockKeyhole,
  Menu,
  X,
  CheckCheck,
  Fingerprint,
} from "lucide-react";
import type { ReactNode } from "react";
export const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: Math.abs(n) > 0 && Math.abs(n) < 1 ? 2 : 0,
  }).format(n);
export const count = (n: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(n);
export const standalone = import.meta.env.VITE_STANDALONE === "1";
const currentPath = () =>
  standalone ? location.hash.slice(1) || "/" : location.pathname;
const hrefFor = (path: string) =>
  standalone ? import.meta.env.BASE_URL + "#" + path : path;
export async function request<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(
    path,
    body === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
  );
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error("The service is unavailable. Please try again.");
  const json = await response.json();
  if (!response.ok)
    throw new Error(
      typeof json === "object" &&
        json &&
        "error" in json &&
        typeof json.error === "string"
        ? json.error
        : "Request failed. Please try again.",
    );
  return json as T;
}
export function useRoute() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const update = () => setPath(currentPath());
    window.addEventListener("popstate", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("hashchange", update);
    };
  }, []);
  return path;
}
export function navigate(url: string) {
  history.pushState(null, "", hrefFor(url));
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo(0, 0);
}
export function Link({
  href,
  children,
  className = "",
  ...props
}: {
  href: string;
  children: ReactNode;
  className?: string;
  "aria-current"?: "page";
}) {
  return (
    <a
      href={hrefFor(href)}
      className={className}
      {...props}
      onClick={(e) => {
        if (
          e.button === 0 &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          e.preventDefault();
          navigate(href);
        }
      }}
    >
      {children}
    </a>
  );
}
export function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="top">
      <div className="wrap head">
        <Link href="/" className="brand">
          <img
            src={import.meta.env.BASE_URL + "mark.svg"}
            alt=""
            width="34"
            height="34"
          />
          TokenFold
        </Link>
        <span className="brand-div" />
        <span className="byline">
          by <b>Meterline</b>
        </span>
        <nav aria-label="Main" className={open ? "open" : ""}>
          {[
            ["/", "Calculator"],
            ["/library", "Model library"],
            ["/methodology", "Methodology"],
          ].map(([url, label]) => (
            <Link
              key={url}
              href={url}
              aria-current={path === url ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/example" className="example-link">
          Example report <ArrowUpRight size={15} />
        </Link>
        <button
          className="mobile-menu icon"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="tiny-line" /> DETERMINISTIC LLM COST ANALYSIS
        </div>
        <h1>
          Find the lowest-cost model mix for every workload.
        </h1>
        <p>
          Compare provider prices, caching and batch discounts to calculate a reproducible monthly estimate.
        </p>
        <div className="hero-actions">
          <a className="hero-primary" href="#workload" onClick={(e) => {
            e.preventDefault();
            document.getElementById("workload")?.scrollIntoView({ behavior: "smooth", block: "start" });
            document.querySelector<HTMLInputElement>("#workload input")?.focus();
          }}>
            Analyze a workload <ArrowRight size={16} />
          </a>
          <Link href="/example" className="hero-secondary">View example report <ArrowUpRight size={15} /></Link>
        </div>
        <div className="hero-facts" aria-label="Product attributes">
          <span><Fingerprint />No sign-up required</span>
          <i />
          <span><LockKeyhole />Draft stays in your browser</span>
        </div>
      </div>
      <img
        className="hero-art"
        src={import.meta.env.BASE_URL + "tokens.webp"}
        alt=""
        width="670"
        height="300"
      />
    </section>
  );
}
export function Footer() {
  return (
    <footer className="wrap foot">
      <span>
        <AudioLines size={16} /> Meterline
      </span>
      <p>TokenFold · LLM cost optimizer</p>
      <Link href="/methodology">
        Calculation methodology <ArrowUpRight size={13} />
      </Link>
    </footer>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="notice" role="status">
      <CheckCheck size={17} />
      {children}
    </p>
  );
}
