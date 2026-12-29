import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:18764");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const seen = (text) =>
    page.getByText(text, { exact: true }).first().waitFor();
  await seen("120 remaining");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "docs/dashboard.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "docs/mobile.png" });
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  await page.setViewportSize({ width: 1440, height: 960 });
  await click("Import");
  await page.locator("input[type=file]").setInputFiles("docs/sample.pdf");
  await page.getByText(/lab access/).waitFor();
  await click("Confirm as new scenario");
  await seen("Robotik");
  await page.reload();
  await seen("120 remaining");
  await click("Scenarios");
  await click("New scenario");
  await page.getByLabel("Name").fill("Study abroad");
  await page.locator("form button").click();
  await page.locator(".card").first().click();
  await page.locator("select").selectOption("Recognized");
  await click("Save");
  await seen("114 remaining");
  await click("Optimize plan");
  await click("Preview");
  await click("Save");
  await page.locator("[role=dialog]").waitFor({ state: "hidden" });
  await click("Calendar");
  const download = page.waitForEvent("download");
  await click("Export deadlines (.ics)");
  assert.equal((await download).suggestedFilename(), "deadlines.ics");
  await page.reload();
  await seen("120 remaining");
  await click("Scenarios");
  await page
    .getByText(/Study abroad/)
    .last()
    .click();
  await seen("114 remaining");
  await page.locator("footer button").click();
  await seen("Studienplan").catch(() => {});
  await page.getByRole("heading", { name: "Studienplan" }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS PDF review, desktop + mobile, fork, credit recognition, optimizer, ICS, persistence, isolation, German",
  );
} finally {
  await browser.close();
}
