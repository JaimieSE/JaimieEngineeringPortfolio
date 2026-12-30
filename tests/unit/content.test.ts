import { expect, test } from "vitest";
import { archEdges, archNodes } from "@/content/architecture";
import { incidentById, incidents } from "@/content/incidents";
import { projectBySlug, projects } from "@/content/projects";
import { skills } from "@/content/skills";

test("ids are unique", () => {
  for (const ids of [projects.map((p) => p.slug), incidents.map((i) => i.id), skills.map((s) => s.id), archNodes.map((n) => n.id)])
    expect(new Set(ids).size).toBe(ids.length);
});

test("every cross-reference resolves", () => {
  const skillIds = skills.map((s) => s.id);
  const nodeIds = archNodes.map((n) => n.id);
  for (const p of projects) {
    p.related?.forEach(projectBySlug);
    p.stages?.forEach((s) => s.incident && incidentById(s.incident));
  }
  for (const i of incidents) {
    const project = projectBySlug(i.project);
    if (i.demo) expect(project.demos).toContain(i.demo);
    i.nodes?.forEach((n) => expect(nodeIds).toContain(n));
  }
  for (const s of skills) {
    s.evidence.forEach((e) => projectBySlug(e.project));
    s.incidents?.forEach(incidentById);
  }
  for (const n of archNodes) {
    n.incidents.forEach(incidentById);
    n.skills.forEach((s) => expect(skillIds).toContain(s));
  }
  for (const e of archEdges) expect(nodeIds).toEqual(expect.arrayContaining([e.from, e.to]));
});
