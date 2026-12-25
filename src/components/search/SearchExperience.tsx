"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { BookOpen, CheckSquare, Download, Map, SearchX } from "lucide-react";
import type { CatalogueSnapshot } from "@/domain/search/catalogue";
import { searchCatalogue } from "@/domain/search/catalogue";
import { Container } from "@/components/ui/Container";
import { BookCard } from "@/components/books/BookCard";
import { PathPlanner } from "@/components/learning/PathPlanner";
import { TechSearchBox } from "./TechSearchBox";
import { cn } from "@/lib/cn";

const kindIcon = { roadmap: Map, checklist: CheckSquare, "sample-chapter": BookOpen, "book-download": Download } as const;

export function SearchExperience({ snapshot }: { snapshot: CatalogueSnapshot }) {
  const params = useSearchParams();
  const query = (params.get("q") ?? "").trim();
  const result = useMemo(() => searchCatalogue(snapshot, query), [snapshot, query]);
  const primary = result.primaryTechnology;

  return (
    <Container className="py-10 sm:py-14">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">Search</h1>
        <p className="mt-3 text-ink-muted">Find a technology to see its books, free resources and the prerequisites to learn first.</p>
        <div className="mt-6">
          <TechSearchBox key={query} technologies={snapshot.technologies} initialQuery={query} />
        </div>
      </div>

      <div aria-live="polite" className="mt-10">
        {!query && <EmptyQuery snapshot={snapshot} />}

        {query && !primary && result.books.length === 0 && result.resources.length === 0 && (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <SearchX aria-hidden className="mx-auto h-8 w-8 text-ink-soft" />
            <h2 className="mt-3 text-xl font-bold">No results for “{query}”</h2>
            <p className="mt-2 text-ink-muted">Pareto2080 currently covers these technologies:</p>
            <TechnologyLinks snapshot={snapshot} />
          </div>
        )}

        {query && (primary || result.books.length > 0 || result.resources.length > 0) && (
          <div className="space-y-12">
            <p className="text-sm text-ink-soft">
              Results for <span className="font-semibold text-ink">“{query}”</span>
            </p>

            {primary && (
              <section aria-labelledby="path-heading" key={primary.id}>
                <PrerequisiteOffer snapshot={snapshot} technologyId={primary.id} />
              </section>
            )}

            {result.books.length > 0 && (
              <section aria-labelledby="books-heading">
                <h2 id="books-heading" className="text-2xl font-bold">
                  Books
                </h2>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {result.books.map((book) => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>
              </section>
            )}

            {result.resources.length > 0 && (
              <section aria-labelledby="resources-heading">
                <h2 id="resources-heading" className="text-2xl font-bold">
                  Free resources
                </h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {result.resources.map((resource) => {
                    const Icon = kindIcon[resource.kind];
                    return (
                      <li key={resource.id}>
                        <Link
                          href={resource.href}
                          className="flex h-full gap-4 rounded-xl border border-line bg-white p-5 shadow-card transition-shadow hover:shadow-lift"
                        >
                          <Icon aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" />
                          <span>
                            <span className="block font-semibold text-navy">{resource.title}</span>
                            <span className="mt-1 block text-sm text-ink-muted">{resource.summary}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </Container>
  );
}

function PrerequisiteOffer({ snapshot, technologyId }: { snapshot: CatalogueSnapshot; technologyId: string }) {
  const [show, setShow] = useState(false);
  const tech = snapshot.technologies.find((t) => t.id === technologyId)!;
  const hasPrerequisites = tech.prerequisites.length > 0;

  return (
    <div>
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <p className="eyebrow">Best match</p>
        <h2 id="path-heading" className="mt-1 text-2xl font-bold">
          {tech.name}
        </h2>
        <p className="mt-2 max-w-2xl text-ink-muted">{tech.summary}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {hasPrerequisites ? (
            <button
              type="button"
              role="switch"
              aria-checked={show}
              onClick={() => setShow((v) => !v)}
              className="inline-flex items-center gap-3 rounded-lg border border-navy/15 bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-navy/40"
            >
              <span
                aria-hidden
                className={cn("relative h-5 w-9 rounded-full transition-colors", show ? "bg-brand-600" : "bg-slate-300")}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
                    show ? "left-[18px]" : "left-0.5",
                  )}
                />
              </span>
              Show recommended prerequisites
            </button>
          ) : (
            <p className="text-sm font-medium text-ink-muted">
              {tech.name} has no prerequisites in the catalogue. It is the starting point.
            </p>
          )}
          <Link href={`/learning-paths/${tech.id}/`} className="text-sm font-semibold text-brand-700 hover:underline">
            Open the full learning path
          </Link>
        </div>
      </div>

      {show && hasPrerequisites && (
        <div className="mt-6">
          <PathPlanner targetId={tech.id} technologies={snapshot.technologies} books={snapshot.books} headingLevel={3} />
        </div>
      )}
    </div>
  );
}

function EmptyQuery({ snapshot }: { snapshot: CatalogueSnapshot }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-8">
      <h2 className="text-xl font-bold">Start with a technology</h2>
      <p className="mt-2 text-ink-muted">Try one of these:</p>
      <TechnologyLinks snapshot={snapshot} />
    </div>
  );
}

function TechnologyLinks({ snapshot }: { snapshot: CatalogueSnapshot }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-3">
      {snapshot.technologies.map((t) => (
        <li key={t.id}>
          <Link
            href={`/search/?q=${encodeURIComponent(t.name)}`}
            className="inline-flex rounded-full border border-navy/20 bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-brand hover:text-brand-700"
          >
            {t.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
