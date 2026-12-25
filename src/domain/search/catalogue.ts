import type { BookSummary, FreeResource, Technology } from "../types";
import { searchDocuments } from "./engine";

export interface CatalogueSnapshot {
  technologies: readonly Technology[];
  books: readonly BookSummary[];
  resources: readonly FreeResource[];
}

export interface CatalogueSearchResult {
  technologies: Technology[];
  books: BookSummary[];
  resources: FreeResource[];
  /** Best-matching technology, used to offer the prerequisite path. */
  primaryTechnology: Technology | undefined;
}

/**
 * Searches technologies, books and free resources together. Anything related to a matched
 * technology (its books and resources) is included even if its own text does not match.
 */
export function searchCatalogue(snapshot: CatalogueSnapshot, query: string): CatalogueSearchResult {
  const techById = new Map(snapshot.technologies.map((t) => [t.id, t]));

  const techHits = searchDocuments(
    snapshot.technologies.map((t) => ({
      id: t.id,
      title: t.name,
      keywords: [...(t.aliases ?? []), t.category],
    })),
    query,
    5,
  );
  const technologies = techHits.map((h) => techById.get(h.document.id)!);
  const matchedTechIds = new Set(technologies.map((t) => t.id));

  const bookDocs = snapshot.books.map((b) => ({
    id: b.id,
    title: `${b.title} ${b.subtitle}`,
    keywords: [...b.keywords, techById.get(b.technologyId)?.name ?? ""],
    book: b,
  }));
  const directBooks = searchDocuments(bookDocs, query, 10).map((h) => h.document.book);
  const relatedBooks = snapshot.books.filter((b) => matchedTechIds.has(b.technologyId));
  const books = dedupeById([...relatedBooks, ...directBooks]);

  const resourceDocs = snapshot.resources.map((r) => ({
    id: r.id,
    title: r.title,
    keywords: r.keywords,
    resource: r,
  }));
  const directResources = searchDocuments(resourceDocs, query, 10).map((h) => h.document.resource);
  const relatedResources = snapshot.resources.filter((r) =>
    r.technologyIds.some((id) => matchedTechIds.has(id)),
  );
  const resources = dedupeById([...directResources, ...relatedResources]);

  return { technologies, books, resources, primaryTechnology: technologies[0] };
}

function dedupeById<T extends { id: string }>(items: readonly T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
}
