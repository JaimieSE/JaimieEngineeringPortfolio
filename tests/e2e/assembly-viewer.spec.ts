import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const viewer = (page: Page) => page.getByRole("region", { name: "Viewer test assembly" });
const stage = (page: Page) => page.getByRole("application", { name: /3D model/ });
const button = (page: Page, name: string) => viewer(page).getByRole("button", { name, exact: true });
const info = (page: Page, name: string) => viewer(page).locator("[aria-live]").getByRole("heading", { name, exact: true });
/** The orientation mark follows the camera, so it tells where the camera is looking from. */
const orientation = (page: Page) => stage(page).locator("svg line").evaluateAll((lines) => lines.flatMap((l) => [Math.round(Number(l.getAttribute("x2"))), Math.round(Number(l.getAttribute("y2")))]).join());
const picture = async (page: Page) => {
  // Lets the last requested frame reach the screen.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return (await stage(page).screenshot()).toString("base64");
};
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

async function open(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("lab/assembly/");
  await button(page, "Open the 3D model").click();
  await expect(button(page, "Front view")).toBeEnabled({ timeout: 25_000 });
  await stage(page).evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 40, behavior: "instant" }));
}

async function at(page: Page, x: number, y: number) {
  const box = (await stage(page).boundingBox())!;
  return { x: box.x + box.width * x, y: box.y + box.height * y };
}

test("components can be selected, isolated, hidden and shown from the list and the model", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  await expect(stage(page).getByText("Test geometry, not a project part")).toBeVisible();
  const whole = await picture(page);

  await button(page, "Shaft").focus();
  await page.keyboard.press("Enter");
  await expect(info(page, "Shaft")).toBeVisible();
  await expect(button(page, "Shaft")).toHaveAttribute("aria-pressed", "true");
  const highlighted = await picture(page);
  expect(highlighted).not.toBe(whole);

  const corner = await at(page, 0.05, 0.5);
  await page.mouse.click(corner.x, corner.y);
  await expect(info(page, "Shaft")).toHaveCount(0);
  expect(await picture(page)).toBe(whole);

  // From the front, the middle of the assembly is the end of the shaft.
  await button(page, "Front view").click();
  const end = await at(page, 0.5, 0.42);
  await page.mouse.click(end.x, end.y);
  await expect(info(page, "Shaft")).toBeVisible();

  // With the shaft hidden, a click does not find it any more.
  await button(page, "Hide").click();
  await expect(button(page, "Show Shaft")).toBeVisible();
  await page.mouse.click(corner.x, corner.y);
  await page.mouse.click(end.x, end.y);
  await expect(info(page, "Shaft")).toHaveCount(0);

  await button(page, "Housing").click();
  await button(page, "Isolate").click();
  await expect(button(page, "Isolate")).toHaveAttribute("aria-pressed", "true");
  await expect(viewer(page).getByRole("button", { name: /^Show / })).toHaveCount(6);
  await expect(button(page, "Hide Bearing ring")).toBeVisible();
  await button(page, "Show all").click();
  await button(page, "Housing").click();
  await button(page, "Reset view").click();
  expect(await picture(page)).toBe(whole);
  expect(errors).toEqual([]);
});

test("the assembly explodes by an adjustable distance and goes back together", async ({ page }) => {
  await open(page);
  const whole = await picture(page);
  await button(page, "Explode").click();
  const slider = viewer(page).getByRole("slider");
  await expect(slider).toHaveValue("100");
  const far = await picture(page);
  await slider.focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuetext", "50 %");
  const half = await picture(page);
  expect(new Set([whole, far, half]).size).toBe(3);
  await button(page, "Assemble").click();
  await expect(slider).toHaveValue("0");
  expect(await picture(page)).toBe(whole);
});

test("the camera turns, moves, zooms, fits and resets with mouse and keyboard", async ({ page }) => {
  await open(page);
  const home = await picture(page);
  const iso = await orientation(page);
  await button(page, "Front view").click();
  await expect.poll(() => orientation(page)).toBe("20,0,0,-20,0,0");
  await button(page, "Side view").click();
  await expect.poll(() => orientation(page)).toBe("0,0,0,-20,-20,0");
  await button(page, "Top view").click();
  await expect.poll(() => orientation(page)).toBe("20,0,0,0,0,20");
  await button(page, "Iso (isometric) view").click();
  await expect.poll(() => orientation(page)).toBe(iso);

  await button(page, "Wire (wireframe) view").click();
  await expect(button(page, "Wire (wireframe) view")).toHaveAttribute("aria-pressed", "true");
  expect(await picture(page)).not.toBe(home);
  await button(page, "Wire (wireframe) view").click();
  expect(await picture(page)).toBe(home);

  const from = await at(page, 0.5, 0.5);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 90, from.y - 60, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => orientation(page)).not.toBe(iso);
  await expect(viewer(page).getByText("Select a component")).toBeVisible();

  const change = async (act: () => Promise<void>) => {
    const before = await picture(page);
    const turned = await orientation(page);
    await act();
    expect(await picture(page)).not.toBe(before);
    return turned === await orientation(page);
  };
  expect(await change(async () => {
    await page.mouse.down({ button: "right" });
    await page.mouse.move(from.x, from.y, { steps: 5 });
    await page.mouse.up({ button: "right" });
  })).toBe(true);
  await change(() => button(page, "Zoom in").click());
  await change(() => button(page, "Fit to view").click());
  await stage(page).focus();
  expect(await change(() => page.keyboard.press("ArrowLeft"))).toBe(false);
  expect(await change(() => page.keyboard.press("ArrowDown"))).toBe(false);
  for (const key of ["Shift+ArrowUp", "+", "-", "0"]) expect(await change(() => page.keyboard.press(key))).toBe(true);
  await button(page, "Reset view").click();
  expect(await picture(page)).toBe(home);

  // The wheel zooms only with Ctrl. Otherwise it scrolls the page.
  await page.mouse.move(from.x, from.y);
  const y = await scrollY(page);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -200);
  await page.keyboard.up("Control");
  await expect.poll(() => picture(page)).not.toBe(home);
  expect(await scrollY(page)).toBe(y);
  const zoomed = await orientation(page);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(y);
  expect(await orientation(page)).toBe(zoomed);
});

test("a view button ends on its view even while the model still glides from a drag", async ({ page }) => {
  await page.goto("lab/assembly/");
  await button(page, "Open the 3D model").click();
  await expect(button(page, "Front view")).toBeEnabled({ timeout: 25_000 });
  const { x, y } = await at(page, 0.4, 0.95);
  for (let i = 0; i < 2; i++) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y - 450, { steps: 4 });
    await page.mouse.up();
  }
  await button(page, "Front view").click();
  await expect.poll(async () => { const now = await orientation(page); await page.waitForTimeout(700); return (await orientation(page)) === now && now; }, { timeout: 15_000 }).toBe("20,0,0,-20,0,0");
});

test("nothing is drawn while idle, and animation ends", async ({ page }) => {
  await page.addInitScript(() => {
    const counter = window as unknown as { draws: number };
    counter.draws = 0;
    for (const name of ["drawElements", "drawArrays"] as const) {
      const draw = WebGL2RenderingContext.prototype[name] as (...args: unknown[]) => void;
      (WebGL2RenderingContext.prototype as unknown as Record<string, unknown>)[name] = function (...args: unknown[]) { counter.draws++; draw.apply(this, args); };
    }
  });
  await page.goto("lab/assembly/");
  await button(page, "Open the 3D model").click();
  await expect(button(page, "Explode")).toBeEnabled({ timeout: 25_000 });
  const draws = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  const settled = async () => {
    await expect.poll(async () => { const n = await draws(); await page.waitForTimeout(400); return (await draws()) - n; }, { timeout: 15_000 }).toBe(0);
    return draws();
  };
  const first = await settled();
  expect(first).toBeGreaterThan(0);
  await button(page, "Explode").click();
  await expect.poll(draws).toBeGreaterThan(first);
  const second = await settled();
  await page.waitForTimeout(1500);
  expect(await draws()).toBe(second);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("a vertical swipe scrolls the page until full touch is on", async ({ page }) => {
    await open(page);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", ...points: { x: number; y: number }[]) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map((p, id) => ({ ...p, id })) });
    const swipe = async (dx: number, dy: number) => {
      const { x, y } = await at(page, 0.5, 0.5);
      await touch("touchStart", { x, y });
      for (let i = 1; i <= 10; i++) await touch("touchMove", { x: x + (dx * i) / 10, y: y + (dy * i) / 10 });
      await touch("touchEnd");
    };
    const iso = await orientation(page);
    const start = await scrollY(page);
    await swipe(0, -180);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(start + 100);
    await swipe(0, 180);
    await page.waitForTimeout(600);
    expect(await orientation(page)).toBe(iso);

    const y = await scrollY(page);
    await swipe(120, 0);
    await expect.poll(() => orientation(page)).not.toBe(iso);
    expect(await scrollY(page)).toBe(y);

    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), start);
    await button(page, "Full touch").tap();
    await expect(button(page, "Full touch")).toHaveAttribute("aria-pressed", "true");
    const held = await scrollY(page);
    const turned = await orientation(page);
    await swipe(0, -120);
    await expect.poll(() => orientation(page)).not.toBe(turned);
    expect(await scrollY(page)).toBe(held);

    // Two fingers that spread zoom, and two that move together pan: neither turns the model.
    const level = await orientation(page);
    const { x: cx, y: cy } = await at(page, 0.5, 0.5);
    for (const [spread, shift] of [[10, 0], [0, 8]]) {
      const before = await picture(page);
      const pair = (i: number) => [{ x: cx - 40 - spread * i, y: cy + shift * i }, { x: cx + 40 + spread * i, y: cy + shift * i }];
      await touch("touchStart", ...pair(0));
      for (let i = 1; i <= 8; i++) await touch("touchMove", ...pair(i));
      await touch("touchEnd");
      expect(await picture(page)).not.toBe(before);
      expect(await orientation(page)).toBe(level);
    }
    expect(await scrollY(page)).toBe(held);

    await button(page, "Full touch").tap();
    await swipe(0, -180);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(held + 100);
  });

  test("a tap selects, and the list opens", async ({ page }) => {
    await open(page);
    await button(page, "Front view").tap();
    const { x, y } = await at(page, 0.5, 0.45);
    await page.touchscreen.tap(x, y);
    await expect(info(page, "Shaft")).toBeVisible();
    await expect(button(page, "Cap bolts")).toBeHidden();
    await viewer(page).getByRole("button", { name: /Components/ }).tap();
    await expect(button(page, "Cap bolts")).toBeVisible();
  });
});

test("the viewer is accessible and never wider than the screen", async ({ page }) => {
  await open(page);
  await button(page, "Cap").click();
  await button(page, "Hide Shaft").click();
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const small = await viewer(page).getByRole("button").evaluateAll((all) => all.map((b) => [b.textContent, b.getBoundingClientRect()] as const).filter(([, r]) => r.width > 0 && (r.width < 44 || r.height < 44)).map(([text]) => text));
    expect(small).toEqual([]);
    if (width === 390 || width === 1440) {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    }
  }
});

test("without WebGL, without the model, or after losing the context, the fallback is shown", async ({ page, context }) => {
  const errors: string[] = [];
  const failed = async (p: Page) => {
    await expect(p.getByRole("alert").filter({ hasText: "could not start" })).toBeVisible({ timeout: 25_000 });
    await expect(p.getByText("Fallback content")).toBeVisible();
  };
  page.on("pageerror", (e) => errors.push(e.message));

  await open(page);
  await stage(page).locator("canvas").evaluate((c: HTMLCanvasElement) => c.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await failed(page);

  await page.route("**/*.glb", (r) => r.abort());
  await page.goto("lab/assembly/");
  await button(page, "Open the 3D model").click();
  await failed(page);

  const blocked = await context.newPage();
  blocked.on("pageerror", (e) => errors.push(e.message));
  await blocked.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await blocked.goto("lab/assembly/");
  await button(blocked, "Open the 3D model").click();
  await failed(blocked);
  expect(errors).toEqual([]);
});

test("an uncompressed model opens without WebAssembly", async ({ page }) => {
  await page.addInitScript(() => { delete (window as { WebAssembly?: unknown }).WebAssembly; });
  await open(page);
});

test("the 3D code and model are fetched only when asked for", async ({ page }) => {
  const models: string[] = [];
  let bytes = 0;
  page.on("response", async (r) => {
    if (r.url().endsWith(".glb")) models.push(r.url());
    else if (r.url().endsWith(".js")) bytes += (await r.body().catch(() => "")).length;
  });
  await page.goto("lab/assembly/");
  await page.waitForLoadState("networkidle");
  expect(models).toEqual([]);
  const before = bytes;
  await button(page, "Open the 3D model").click();
  await expect(button(page, "Front view")).toBeEnabled({ timeout: 25_000 });
  expect(models).toHaveLength(1);
  // Uncompressed.
  expect(bytes - before).toBeLessThan(1_100_000);
});
