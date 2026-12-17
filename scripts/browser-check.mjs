import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
await mkdir("media", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
  recordVideo: { dir: "artifacts/video", size: { width: 1280, height: 890 } },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto(origin);
  await page.getByRole("heading", { name: "Workload builder" }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "media/workload-studio.png", fullPage: true });
  await page.waitForTimeout(1000);
  await page
    .getByRole("spinbutton", { name: "Requests / month" })
    .fill("150000");
  await page.reload();
  assert.equal(
    await page
      .getByRole("spinbutton", { name: "Requests / month" })
      .inputValue(),
    "150000",
  );
  await page.getByRole("button", { name: "Add workload", exact: true }).click();
  assert.equal(
    await page.getByRole("heading", { name: /Workload [12]$/ }).count(),
    2,
  );
  await page.getByRole("button", { name: "Remove workload 2" }).click();
  await page.getByRole("button", { name: "Generate savings report" }).click();
  await page.waitForURL("**/r/**");
  await page.getByRole("heading", { name: "Your savings report." }).waitFor();
  await page.screenshot({ path: "media/savings-report.png", fullPage: true });
  await page.waitForTimeout(1200);
  const reportURL = page.url();
  const html = await (await page.request.get(reportURL)).text();
  assert.match(html, /twitter:card/);
  await page.getByRole("link", { name: "Model library", exact: true }).click();
  await page.getByRole("textbox", { name: "Search models" }).fill("Gemini");
  await page.screenshot({ path: "media/model-library.png", fullPage: true });
  await page.waitForTimeout(1000);
  await page.getByRole("link", { name: "Calculator", exact: true }).click();
  await page.getByRole("button", { name: "Describe with AI" }).click();
  await page
    .getByRole("textbox", { name: "Workload description" })
    .fill(
      "Our GPT-4-class support assistant handles 40,000 chats every month.",
    );
  await page.getByRole("button", { name: "Extract workload" }).click();
  await page.getByRole("status").waitFor();
  assert.match(await page.getByRole("status").innerText(), /manual|review/i);
  await page.waitForTimeout(800);
  await context.close();
  await page.video().saveAs("media/walkthrough.webm");
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  await mobile.goto(origin);
  await mobile.getByRole("heading", { name: "Workload builder" }).waitFor();
  await mobile.evaluate(() => document.fonts.ready);
  assert.ok(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await mobile.screenshot({
    path: "media/mobile-calculator.png",
    fullPage: true,
  });
  assert.deepEqual(errors, []);
  console.log(
    "Browser flow passed, including reload, multiple lines, report metadata, search, intake fallback, and mobile layout.",
  );
} finally {
  await browser.close();
}
