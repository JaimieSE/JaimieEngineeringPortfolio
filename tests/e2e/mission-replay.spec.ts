import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { dashboardSession, syntheticRecording } from "../fixtures/recording";

const replay = (page: Page) => page.getByRole("region", { name: "Mission replay" });
const choose = (page: Page, content: unknown) => replay(page).locator("input[type=file]").setInputFiles({ name: "run.json", mimeType: "application/json", buffer: Buffer.from(typeof content === "string" ? content : JSON.stringify(content)) });

test.beforeEach(async ({ page }) => {
  await page.goto("projects/lite3/");
  await expect(replay(page).getByRole("heading", { name: "No mission recording is published yet" })).toBeVisible();
});

test("a recording plays, seeks and shows missing data as missing", async ({ page }) => {
  const r = replay(page);
  // The file must stay on the device, so no request may carry a body.
  const sent: string[] = [];
  page.on("request", (q) => q.postDataBuffer() && sent.push(q.url()));
  await choose(page, syntheticRecording());
  await expect(r.getByText("Test data, not a robot run", { exact: true })).toBeVisible();

  await r.getByRole("button", { name: /Test event/ }).click();
  await expect(r.getByText("0:05.0 / 0:59.9")).toBeVisible();
  await expect(r.getByText("55.27 °C")).toBeVisible();
  await r.getByRole("button", { name: /Test dropout starts/ }).click();
  const time = r.getByRole("slider", { name: "Time" });
  for (let i = 0; i < 3; i++) await time.press("ArrowRight");
  // Position and scan rate have stopped; temperature and latency have not.
  await expect(r.getByText("No data", { exact: true }).and(r.locator("span"))).toHaveCount(2);
  await expect(r.getByRole("img", { name: /last known position is outlined/ })).toBeVisible();

  await time.press("End");
  await r.getByRole("button", { name: "10×" }).click();
  await r.getByRole("button", { name: "Play" }).click();
  await expect(r.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(r.getByText("0:59.9 / 0:59.9")).toBeVisible({ timeout: 12_000 });
  await expect(r.getByRole("button", { name: "Play" })).toBeVisible();
  expect(sent).toEqual([]);
});

test("the open replay is accessible and fits every width", async ({ page }) => {
  await choose(page, syntheticRecording());
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `overflow at ${width}px`).toBeLessThanOrEqual(0);
  }
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
});

test("a bad file is explained, and does not replace an open recording", async ({ page }) => {
  const r = replay(page);
  await choose(page, "{ nope");
  await expect(r.getByRole("alert")).toContainText("not valid JSON");
  await choose(page, { source: "recorded", events: [{ t: 3, label: "Only event" }] });
  await expect(r.getByRole("alert")).toHaveCount(0);
  await expect(r.getByText("no position data")).toBeVisible();
  await expect(r.getByText("no sensor channels")).toBeVisible();
  await expect(r.getByRole("button", { name: "Play" })).toBeDisabled();
  await expect(r.getByText("has not been checked")).toBeVisible();
  await choose(page, "[]");
  await expect(r.getByRole("alert")).toContainText("top level");
  await expect(r.getByText("Only event")).toBeVisible();
  await r.getByRole("button", { name: "Close" }).click();
  await expect(r.getByRole("heading", { name: "No mission recording is published yet" })).toBeVisible();
});

test("a dashboard session opens, and a simulator run is labelled as test data", async ({ page }) => {
  const r = replay(page);
  await choose(page, dashboardSession());
  await expect(r.getByText("Test data, not a robot run", { exact: true })).toBeVisible();
  await expect(r.getByText("odom frame are left out")).toBeVisible();
  await r.getByRole("button", { name: /Telemetry lost/ }).click();
  await expect(r.getByText("No data", { exact: true }).and(r.locator("span"))).toHaveCount(6);
  await choose(page, dashboardSession("ros"));
  await expect(r.getByText("Test data, not a robot run", { exact: true })).toHaveCount(0);
  await expect(r.getByText("has not been checked")).toBeVisible();
});
