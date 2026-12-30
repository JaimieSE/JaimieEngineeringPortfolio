import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "projects/", "workbench/", "black-box/", "skills/", "about/", "contact/", "recruiter/"];
  return [...pages, ...projects.map((p) => `projects/${p.slug}/`)].map((path) => ({ url: `${siteUrl}/${path}` }));
}
