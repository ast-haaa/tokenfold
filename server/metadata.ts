import type { Report } from "../shared/engine.ts";
function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
export function reportMetadata(
  html: string,
  report: Report,
  id: string,
  origin: string,
) {
  const safeId = encodeURIComponent(id);
  const url = escapeHtml(origin + "/r/" + safeId);
  const image = escapeHtml(origin + "/api/cards/" + safeId + ".png");
  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.abs(report.annual));
  const title = escapeHtml(
    amount +
      " in potential annual " +
      (report.annual >= 0 ? "savings" : "additional spend") +
      " | TokenFold",
  );
  const description = escapeHtml(
    "Explore the workload, model comparisons and pricing behind this estimate.",
  );
  const graph = {
    "og:type": "website",
    "og:title": title,
    "og:description": description,
    "og:url": url,
    "og:image": image,
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": title,
  };
  const twitter = {
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
  };
  const tags = [
    `<link rel="canonical" href="${url}">`,
    ...Object.entries(graph).map(
      ([key, val]) => `<meta property="${key}" content="${val}">`,
    ),
    ...Object.entries(twitter).map(
      ([key, val]) => `<meta name="${key}" content="${val}">`,
    ),
  ];
  return html
    .replace(/<title>.*?<\/title>/, () => "<title>" + title + "</title>")
    .replace("<!--report-meta-->", () => tags.join("\n"));
}
export function missingReportMetadata(html: string) {
  return html
    .replace(
      /<title>.*?<\/title>/,
      () => "<title>Report not found | TokenFold</title>",
    )
    .replace(
      "<!--report-meta-->",
      () => '<meta name="robots" content="noindex">',
    );
}
