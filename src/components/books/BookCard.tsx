import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BookSummary } from "@/domain/types";
import { BookCover } from "./BookCover";
import { AvailabilityBadge } from "./AvailabilityBadge";

export function BookCard({
  book,
  prerequisiteNames,
  categoryName,
}: {
  book: BookSummary;
  prerequisiteNames?: readonly string[];
  categoryName?: string;
}) {
  const href = `/books/${book.slug}/`;
  return (
    <article className="group relative flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-shadow hover:shadow-lift">
      <div className="mx-auto w-full max-w-[220px] transition-transform duration-200 group-hover:-translate-y-1">
        <BookCover book={book} />
      </div>
      <div className="mt-6 flex flex-1 flex-col">
        {categoryName && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">{categoryName}</p>}
        <AvailabilityBadge status={book.status} />
        <h3 className="mt-3 text-xl font-bold">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-brand">
            {book.title} <span className="text-ink-soft">— {book.subtitle}</span>
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{book.summary}</p>
        {prerequisiteNames && prerequisiteNames.length > 0 && (
          <p className="mt-3 text-xs text-ink-soft">
            <span className="font-semibold text-ink-muted">Learn first:</span> {prerequisiteNames.join(" → ")}
          </p>
        )}
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
          View details
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
