import type { MetadataRoute } from "next";
import { catalogue } from "@/services/catalogue";
import { absoluteUrl } from "@/lib/seo";
import { listAssessmentInfos } from "@/server/assessment/catalog";

export const dynamic = "force-static";

// A fixed date keeps the sitemap deterministic between builds.
const lastModified = new Date("2026-12-25");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [books, technologies, checklists, assessments] = await Promise.all([
    catalogue.listBooks(),
    catalogue.listTechnologies(),
    catalogue.listChecklists(),
    listAssessmentInfos(),
  ]);

  const paths = [
    "/",
    "/books/",
    "/learning-paths/",
    "/free-resources/",
    "/about/",
    "/contact/",
    "/assessments/",
    "/privacy/",
    ...assessments.map((a) => `/assessments/${a.slug}/`),
    ...books.map((b) => `/books/${b.slug}/`),
    ...technologies.map((t) => `/learning-paths/${t.id}/`),
    ...checklists.map((c) => `/free-resources/${c.slug}/`),
  ];

  return paths.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.split("/").length > 3 ? 0.6 : 0.8,
  }));
}
