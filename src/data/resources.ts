import type { FreeResource } from "@/domain/types";
import { books } from "./books";
import { checklists } from "./checklists";
import { technologies } from "./technologies";

const roadmaps: FreeResource[] = technologies.map((tech) => ({
  id: `roadmap-${tech.id}`,
  kind: "roadmap",
  title: tech.prerequisites.length > 0 ? `Learning roadmap: the path to ${tech.name}` : `Learning roadmap: start with ${tech.name}`,
  summary:
    tech.prerequisites.length > 0
      ? `The prerequisites to learn before ${tech.name}, in order, with an option to mark what you already know.`
      : `${tech.name} has no prerequisites in the Pareto2080 catalogue. See what it unlocks next.`,
  href: `/learning-paths/${tech.id}/`,
  technologyIds: [tech.id],
  keywords: ["roadmap", "learning path", "prerequisites", tech.name],
}));

const bookDownloads: FreeResource[] = books
  .filter((b) => b.freeDownload)
  .map((b) => ({
    id: `download-${b.id}`,
    kind: "book-download",
    title: `${b.title}: ${b.subtitle} (free PDF)`,
    summary: b.freeDownload!.note,
    href: `/books/${b.slug}/`,
    technologyIds: [b.technologyId],
    keywords: ["free", "download", "pdf", "book", b.title],
  }));

const checklistResources: FreeResource[] = checklists.map((c) => ({
  id: `checklist-${c.id}`,
  kind: "checklist",
  title: c.title,
  summary: c.summary,
  href: `/free-resources/${c.slug}/`,
  technologyIds: [c.technologyId],
  keywords: ["checklist", "self-assessment", "skills"],
}));

/** Free, publicly accessible resources. Sample chapters are added here only once the author supplies one. */
export const resources: readonly FreeResource[] = [...bookDownloads, ...roadmaps, ...checklistResources];
