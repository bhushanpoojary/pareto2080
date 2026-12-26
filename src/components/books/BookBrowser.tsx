"use client";

import { useId, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { BookSummary } from "@/domain/types";
import { searchDocuments } from "@/domain/search/engine";
import { BookCard } from "./BookCard";

export function BookBrowser({
  books,
  prerequisitesByBook,
  categoryNames,
}: {
  books: readonly BookSummary[];
  prerequisitesByBook: Readonly<Record<string, readonly string[]>>;
  categoryNames?: Readonly<Record<string, string>>;
}) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const docs = useMemo(
    () => books.map((b) => ({ id: b.id, title: `${b.title} ${b.subtitle}`, keywords: b.keywords, book: b })),
    [books],
  );
  const visible = query.trim() ? searchDocuments(docs, query).map((h) => h.document.book) : books;

  return (
    <div>
      <div className="max-w-md">
        <label htmlFor={inputId} className="text-sm font-semibold text-navy">
          Filter books
        </label>
        <div className="relative mt-2">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. Docker or containers"
            className="w-full rounded-lg border border-navy/20 bg-white py-3 pl-10 pr-3 text-base placeholder:text-slate-500 focus:border-brand"
          />
        </div>
      </div>

      <p className="mt-4 text-sm text-ink-soft" aria-live="polite">
        {visible.length} {visible.length === 1 ? "book" : "books"}
        {query.trim() ? ` matching “${query.trim()}”` : ""}
      </p>

      {visible.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              prerequisiteNames={prerequisitesByBook[book.id]}
              categoryName={categoryNames?.[book.categoryId]}
            />
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-xl border border-line bg-surface p-6 text-ink-muted">No books match that filter. Try a technology name such as Linux or Kubernetes.</p>
      )}
    </div>
  );
}
