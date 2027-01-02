import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const heading = (page: Page, name: string) => page.getByRole("region", { name: "The room in 3D" }).getByRole("heading", { level: 3, name });

async function openRoom(page: Page) {
  await page.goto("workbench/");
  await page.getByRole("button", { name: "Open the 3D room" }).click();
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeEnabled({ timeout: 25_000 });
}

test("3D code and models are fetched only when asked for", async ({ page }) => {
  let bytes = 0;
  const models: string[] = [];
  page.on("response", async (r) => {
    bytes += (await r.body().catch(() => Buffer.alloc(0))).length;
    if (r.url().endsWith(".glb")) models.push(`${r.status()}`);
  });
  await page.goto("");
  await page.goto("workbench/");
  await page.waitForLoadState("networkidle");
  expect(models).toEqual([]);
  const before = bytes;
  await page.getByRole("button", { name: "Open the 3D room" }).click();
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeEnabled({ timeout: 25_000 });
  expect(models).toEqual(Array(5).fill("200"));
  // Uncompressed; about 0.6 MB of it travels once the server gzips the script.
  expect(bytes - before).toBeLessThan(1_300_000);
});

test("stations can be chosen by button, keyboard and in the room, and lead to their projects", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoom(page);
  const stations = page.getByRole("group", { name: "Station" });

  await stations.getByRole("button", { name: "Electronics Bench" }).focus();
  await page.keyboard.press("Enter");
  await expect(heading(page, "Electronics Bench")).toBeVisible();
  await page.getByRole("button", { name: "Turn left" }).click();
  await page.getByRole("button", { name: "Zoom out" }).click();
  await page.getByRole("button", { name: "Back to the whole room" }).click();
  await expect(heading(page, "Whole room")).toBeVisible();
  await page.getByRole("button", { name: /^Motion Rig\s*1 project/ }).click();
  await expect(heading(page, "Motion Rig")).toBeVisible();
  await expect(page.getByRole("link", { name: /DalLegs wall-cleaning robot.*hangs from ropes/ })).toBeVisible();
  await page.getByRole("button", { name: "Back to the whole room" }).click();

  const canvas = page.getByRole("img", { name: /3D workshop/ });
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width * 0.2, y: box.height * 0.6 } });
  await expect(heading(page, "Robotics Arena")).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
  await page.getByRole("region", { name: "The room in 3D" }).getByRole("link", { name: /Lite3/ }).click();
  await expect(page).toHaveURL(/projects\/lite3\/$/);
  expect(errors).toEqual([]);
});

test("the page scrolls past the room, and nothing overflows on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openRoom(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole("img", { name: /3D workshop/ }).hover();
  const y = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y);
});

test("without WebGL the page says so and keeps the list", async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto("workbench/");
  await page.getByRole("button", { name: "Open the 3D room" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "could not start" })).toBeVisible();
  await expect(page.getByRole("link", { name: /DalLegs/ })).toBeVisible();
});
