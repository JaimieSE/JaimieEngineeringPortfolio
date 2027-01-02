import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { media } from "@/content/media";
import { projectBySlug } from "@/content/projects";

const exists = (src = "") => existsSync(`public${src}`);

test.each(media.map((m) => [m.src, m] as const))("%s is complete and labelled honestly", (src, m) => {
  projectBySlug(m.project);
  expect(m.slots).not.toHaveLength(0);
  expect(m.width).toBeGreaterThan(0);
  expect(m.height).toBeGreaterThan(0);
  expect(exists(src)).toBe(true);
  expect(m.caption.trim()).not.toBe("");
  expect(src.includes("images/concept/")).toBe(m.kind === "concept");
  if (m.kind === "concept") {
    expect(m.alt).toBe("");
    expect(m.caption).toMatch(/concept render/i);
  } else expect(m.alt.trim()).not.toBe("");
  if (m.kind === "video") {
    expect(m.poster && exists(m.poster)).toBe(true);
    expect(m.poster).not.toContain("images/concept/");
    // Cards and headers are links or have overlays, which would block the player controls.
    expect(m.slots).toEqual(["detail"]);
  }
});
