import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { projects } from "../../content/projects";
import { ownershipLabel } from "../../lib/labels";

const routes = ["", "projects/", "workbench/", "black-box/", "skills/", "about/", "contact/", "recruiter/", ...projects.map((p) => `projects/${p.slug}/`)];

for (const route of routes) {
  test(`/${route} loads cleanly, is accessible and fits every width`, async ({ page, request }) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveCount(1);

    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      // Polled because scrollWidth can be stale for a frame after a resize.
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `overflow at ${width}px`).toBeLessThanOrEqual(0);
    }

    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);

    const links = await page.locator("a[href]").evaluateAll((all) => [...new Set((all as HTMLAnchorElement[]).filter((a) => a.origin === location.origin).map((a) => a.href))]);
    for (const link of links) {
      const res = await request.get(link);
      expect(res.status(), link).toBe(200);
      const hash = new URL(link).hash.slice(1);
      if (hash) expect(await res.text(), link).toContain(`id="${hash}"`);
    }
    expect(problems).toEqual([]);
  });
}

test("the homepage map can be filtered", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Filter the speckle" }).click();
  await expect(page.getByText("The robot has a way through")).toBeVisible();
});

test("choosing a role on the homepage opens a filtered archive", async ({ page }) => {
  await page.goto("");
  await page.getByRole("link", { name: "Industrial automation" }).click();
  await expect(page.getByRole("button", { name: "Industrial automation" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("2 of 10 projects")).toBeVisible();
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.getByText("10 of 10 projects")).toBeVisible();
});

test("incidents filter by discipline, and a link opens its record", async ({ page }) => {
  await page.goto("black-box/?focus=field");
  await expect(page.getByText("4 of 5 incidents")).toBeVisible();
  await page.goto("black-box/#bb-002");
  await expect(page.locator("#bb-002")).toBeInViewport();
});

test("architecture nodes work from the keyboard", async ({ page }) => {
  await page.goto("projects/lite3/");
  await page.getByRole("button", { name: "Perception model" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("The model is a teammate's work.", { exact: false }).first()).toBeVisible();
});

test("LiDAR demo switches between raw and filtered", async ({ page }) => {
  await page.goto("projects/lite3/");
  const demo = page.getByRole("region", { name: "LiDAR speckle filter" });
  await expect(demo.getByText("No route.", { exact: false })).toBeVisible();
  await demo.getByRole("button", { name: "Filtered" }).click();
  await expect(demo.getByText("Route found", { exact: false })).toBeVisible();
  await demo.getByRole("button", { name: "Reset" }).click();
  await expect(demo.getByText("No route.", { exact: false })).toBeVisible();
});

test("odometry preset rejects the recorded jump and reset recovers", async ({ page }) => {
  await page.goto("projects/lite3/");
  const demo = page.getByRole("region", { name: /odometry/i });
  await demo.getByRole("button", { name: /14\.8/ }).click();
  await expect(demo.getByText(/rejected/i).first()).toBeVisible();
  await demo.getByRole("button", { name: /reset/i }).click();
  await expect(demo.getByText(/accepted/i).first()).toBeVisible();
});

test("winch and inverter controls change what is shown", async ({ page }) => {
  for (const slug of ["dallegs", "inverter"]) {
    await page.goto(`projects/${slug}/`);
    const slider = page.getByRole("slider").first();
    const before = await slider.inputValue();
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    expect(await slider.inputValue()).not.toBe(before);
    await page.getByRole("button", { name: /reset/i }).click();
    expect(await slider.inputValue()).toBe(before);
  }
});

test("robot annotations open the matching part in the inspector", async ({ page }) => {
  await page.goto("");
  await page.getByRole("link", { name: /^LiDAR/ }).click();
  await expect(page).toHaveURL(/node=lidar/);
  const inspector = page.getByRole("region", { name: "System inspector" });
  await expect(inspector.getByRole("button", { name: /Livox/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /^RGB-D camera/ }).click();
  await expect(inspector.getByRole("button", { name: /Orbbec/ })).toHaveAttribute("aria-pressed", "true");
});

test("on a phone, choosing a part brings its details into view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("projects/lite3/");
  const inspector = page.getByRole("region", { name: "System inspector" });
  await inspector.getByRole("button", { name: /Livox/ }).click();
  await expect(inspector.getByRole("heading", { name: "Livox MID-360 LiDAR" })).toBeInViewport();
});

test("the phone menu opens, navigates and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Black Box" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Black Box" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
});

test("the DalLegs carriage moves and resets", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("projects/dallegs/");
  const x = page.getByRole("slider").first();
  await expect(x).toHaveValue("0.5");
  await page.getByRole("button", { name: "Move", exact: true }).click();
  await expect(x).not.toHaveValue("0.5");
  await page.getByRole("button", { name: /reset/i }).click();
  await expect(x).toHaveValue("0.5");
});

test("robot labels and the concept caption are never cut off or over the headline", async ({ page }) => {
  for (const route of ["", "projects/lite3/"])
    for (const width of [768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const clipped = await page.locator("figure:has(picture)").evaluate((figure) => {
        let box = figure.parentElement!;
        while (box !== document.body && getComputedStyle(box).overflow !== "hidden") box = box.parentElement!;
        const limit = box.getBoundingClientRect();
        const text = document.createRange();
        text.selectNodeContents(document.querySelector("h1")!);
        const lines = [...text.getClientRects()];
        return [...figure.querySelectorAll("li a, li button, figcaption")]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.right > limit.right + 1 || r.bottom > limit.bottom + 1 || r.left < limit.left || r.top < limit.top || lines.some((h) => r.left < h.right && r.right > h.left && r.top < h.bottom && r.bottom > h.top); })
          .map((e) => e.textContent);
      });
      expect(clipped, `${route || "home"} at ${width}px`).toEqual([]);
    }
});

test("the incident index jumps to a record, and records collapse", async ({ page }) => {
  await page.goto("black-box/");
  await page.getByRole("navigation", { name: "Incidents" }).getByRole("link", { name: /The computer that ran near/ }).click();
  const record = page.locator("#bb-003");
  await expect(record).toBeInViewport();
  await expect(record.getByRole("heading", { name: "Finding" })).toBeVisible();
  await record.getByText("Investigation", { exact: true }).click();
  await expect(record.getByRole("heading", { name: "Finding" })).toBeHidden();
});

test("the recruiter view prints on two pages", async ({ page }) => {
  await page.goto("recruiter/");
  const pdf = await page.pdf({ format: "A4", margin: { top: "12mm", bottom: "12mm", left: "13mm", right: "13mm" } });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
});

test("the DalLegs assembly opens each part from the picture and the buttons", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("projects/dallegs/");
  const r = page.getByRole("region", { name: "Robot assembly" });
  await r.getByRole("button", { name: "Body" }).last().click();
  await expect(r.getByRole("img", { name: /picture of the body/ })).toBeVisible();
  await expect(r.getByText("Teammate contribution")).toBeVisible();
  for (const name of ["Arm", "Brush", "Whole robot"]) {
    await r.getByRole("button", { name }).press("Enter");
    await expect(r.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect.poll(() => r.getByRole("img", { name: /CAD picture/ }).evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBe(1140);
  }
});

test("selected work states the problem, my part, who owns each result and the status", async ({ page }) => {
  await page.goto("");
  const cards = page.getByRole("region", { name: "Selected work" }).getByRole("listitem");
  for (const p of projects.filter((p) => p.preview)) {
    const card = cards.filter({ has: page.getByRole("link", { name: p.title }) });
    await expect(card).toContainText(p.preview!.challenge);
    await expect(card).toContainText(p.preview!.mine);
    await expect(card).toContainText(p.status);
    for (const r of p.preview!.results)
      await expect(card.getByRole("listitem").filter({ hasText: r.label })).toContainText(ownershipLabel[r.owner]);
    await expect(card.locator("figcaption")).toHaveText(p.slug === "lite3" ? /^Synthetic map for illustration/ : p.slug === "dallegs" ? "Team CAD" : /^Concept render/);
  }
  await expect(cards.filter({ hasText: "Load-cell validation" }).last()).toContainText("Pending");
  await cards.filter({ hasText: "Lite3" }).click();
  await expect(page).toHaveURL(/projects\/lite3/);
});

test("on a phone, the robot is on the first screen and project work on the second", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("");
  const bottom = async (name: RegExp) => { const b = (await page.getByRole("img", { name }).boundingBox())!; return b.y + b.height; };
  expect(await bottom(/four-legged robot/)).toBeLessThan(844);
  expect(await bottom(/map after filtering/)).toBeLessThan(2 * 844);
});

test("on a phone, the filter is one row of full-size buttons that keeps the choice in view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, label] of [["projects/?focus=field", "Filter by discipline"], ["black-box/?focus=field", /filter/i]] as const) {
    await page.goto(route);
    const buttons = page.getByRole("group", { name: label }).getByRole("button");
    await expect(buttons.filter({ hasText: "Field application" })).toBeInViewport({ ratio: 1 });
    const boxes = await buttons.evaluateAll((all) => all.map((b) => b.getBoundingClientRect().toJSON()));
    expect(new Set(boxes.map((b) => b.y)).size).toBe(1);
    expect(Math.min(...boxes.map((b) => b.height))).toBeGreaterThanOrEqual(44);
  }
});
