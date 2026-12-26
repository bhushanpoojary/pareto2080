export type TechnologyId = string;

export type TechnologyCategory =
  | "foundations"
  | "containers"
  | "orchestration"
  | "platform"
  | "languages"
  | "cloud"
  | "architecture";

/** A subject a learner can study. Prerequisites form a directed acyclic graph. */
export interface Technology {
  id: TechnologyId;
  name: string;
  category: TechnologyCategory;
  /** One-sentence description of what the technology is for. */
  summary: string;
  /** Technologies that should be understood first (direct prerequisites only). */
  prerequisites: readonly TechnologyId[];
  /** Alternative names used by the search, e.g. "k8s". */
  aliases?: readonly string[];
}

export type Availability =
  | "free-release-candidate"
  | "approved-pending-checks"
  | "coming-soon"
  | "planned"
  | "available";

export type CategoryId = string;

/**
 * A subject area that groups books (for example "DevOps & Cloud Native"). Categories organise the
 * catalogue by domain; learning paths organise it by prerequisites. A category with no books is never shown.
 */
export interface Category {
  /** Also used as the URL slug: /categories/<id>/. */
  id: CategoryId;
  name: string;
  /** One sentence for cards and meta descriptions. */
  summary: string;
  description: readonly string[];
  /** Plain-language level range shown beside the book count, e.g. "Beginner to advanced". */
  levelLabel?: string;
  /** The technology at the end of the category's main learning path, if it has one. */
  pathTargetId?: TechnologyId;
}

export interface BookChapter {
  number: number;
  title: string;
  highlight: string;
}

export interface SampleChapter {
  title: string;
  pages?: string;
  /** Public URL of a free sample. Only ever point at a deliberately published sample. */
  href: string;
}

export interface FreeDownload {
  /** Site path or absolute URL (for example a public Azure Blob container). */
  href: string;
  label: string;
  format: string;
  sizeLabel: string;
  /** Plain-language description of what is and is not included. */
  note: string;
}

export interface BookFact {
  label: string;
  value: string;
}

export interface BookCoverDesign {
  blurb: string;
  terminal: readonly { command: string; output?: string }[];
}

export interface Book {
  id: string;
  slug: string;
  technologyId: TechnologyId;
  categoryId: CategoryId;
  /** Short title shown on the cover, e.g. "Linux". */
  title: string;
  subtitle: string;
  seriesNumber: number;
  author: string;
  status: Availability;
  cover: BookCoverDesign;
  /** One or two sentences for cards and meta descriptions. */
  summary: string;
  description: readonly string[];
  audience: string;
  facts: readonly BookFact[];
  /** Outcomes the book teaches, or the planned focus while the book is not yet written. */
  outcomes: readonly string[];
  outcomesAreConfirmed: boolean;
  chapters: readonly BookChapter[];
  /** Hands-on labs in the manuscript, when known. */
  labs?: readonly string[];
  pages?: number;
  /** Honest publication/testing status shown on the detail page. */
  publicationNotes?: readonly string[];
  sampleChapter?: SampleChapter;
  /** A deliberately free edition of the whole book. Remove it when the book becomes premium. */
  freeDownload?: FreeDownload;
  keywords: readonly string[];
}

/** The subset of a book needed by cards and search; keeps client payloads small. */
export type BookSummary = Pick<
  Book,
  | "id"
  | "slug"
  | "technologyId"
  | "categoryId"
  | "title"
  | "subtitle"
  | "seriesNumber"
  | "author"
  | "status"
  | "cover"
  | "summary"
  | "keywords"
>;

export type ResourceKind = "roadmap" | "checklist" | "sample-chapter" | "book-download";

export interface FreeResource {
  id: string;
  kind: ResourceKind;
  title: string;
  summary: string;
  href: string;
  technologyIds: readonly TechnologyId[];
  keywords: readonly string[];
}

export interface ChecklistGroup {
  title: string;
  items: readonly string[];
}

export interface Checklist {
  id: string;
  slug: string;
  title: string;
  summary: string;
  technologyId: TechnologyId;
  groups: readonly ChecklistGroup[];
}
