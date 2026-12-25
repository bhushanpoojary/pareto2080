import type { Book, BookSummary, Checklist, FreeResource, Technology } from "@/domain/types";
import { PrerequisiteGraph } from "@/domain/prerequisites";
import { books } from "@/data/books";
import { checklists } from "@/data/checklists";
import { resources } from "@/data/resources";
import { technologies } from "@/data/technologies";

/**
 * Read-only catalogue access. Pages depend on this interface rather than on the data files,
 * so a Phase 2 ASP.NET Core API can be introduced by adding another implementation
 * (all methods are async to allow for network I/O) without touching the UI.
 */
export interface CatalogueRepository {
  getGraph(): Promise<PrerequisiteGraph>;
  listTechnologies(): Promise<readonly Technology[]>;
  getTechnology(id: string): Promise<Technology | undefined>;
  listBooks(): Promise<readonly Book[]>;
  getBookBySlug(slug: string): Promise<Book | undefined>;
  getBookForTechnology(technologyId: string): Promise<Book | undefined>;
  listResources(): Promise<readonly FreeResource[]>;
  listChecklists(): Promise<readonly Checklist[]>;
  getChecklistBySlug(slug: string): Promise<Checklist | undefined>;
}

export function toBookSummary(book: Book): BookSummary {
  const { id, slug, technologyId, title, subtitle, seriesNumber, author, status, cover, summary, keywords } = book;
  return { id, slug, technologyId, title, subtitle, seriesNumber, author, status, cover, summary, keywords };
}

export class StaticCatalogueRepository implements CatalogueRepository {
  private readonly graph = PrerequisiteGraph.from(technologies);

  async getGraph() {
    return this.graph;
  }
  async listTechnologies() {
    return this.graph.all();
  }
  async getTechnology(id: string) {
    return this.graph.has(id) ? this.graph.get(id) : undefined;
  }
  async listBooks() {
    return books;
  }
  async getBookBySlug(slug: string) {
    return books.find((b) => b.slug === slug);
  }
  async getBookForTechnology(technologyId: string) {
    return books.find((b) => b.technologyId === technologyId);
  }
  async listResources() {
    return resources;
  }
  async listChecklists() {
    return checklists;
  }
  async getChecklistBySlug(slug: string) {
    return checklists.find((c) => c.slug === slug);
  }
}

export const catalogue: CatalogueRepository = new StaticCatalogueRepository();
