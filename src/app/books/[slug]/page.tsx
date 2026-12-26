import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, FlaskConical, Info } from "lucide-react";
import { catalogue, toBookSummary } from "@/services/catalogue";
import { resolvePrerequisites } from "@/domain/prerequisites";
import { availability } from "@/lib/availability";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { BookCover } from "@/components/books/BookCover";
import { AvailabilityBadge } from "@/components/books/AvailabilityBadge";
import { PurchasePanel } from "@/components/books/PurchasePanel";
import { PathChain } from "@/components/learning/PathChain";
import { AssessmentCallout } from "@/components/assessment/AssessmentCallout";
import { findAssessmentFor } from "@/server/assessment/catalog";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await catalogue.listBooks()).map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = await catalogue.getBookBySlug(slug);
  if (!book) return {};
  return pageMetadata({
    title: `${book.title}: ${book.subtitle}`,
    description: book.summary,
    path: `/books/${book.slug}/`,
  });
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const book = await catalogue.getBookBySlug(slug);
  if (!book) notFound();

  const [graph, allBooks, assessment, category] = await Promise.all([
    catalogue.getGraph(),
    catalogue.listBooks(),
    findAssessmentFor("book", book.slug),
    catalogue.getCategoryBySlug(book.categoryId),
  ]);
  const prerequisites = resolvePrerequisites(graph, book.technologyId);
  const unlocks = graph.directDependents(book.technologyId);
  const summary = toBookSummary(book);
  const status = availability[book.status];
  const bookByTech = new Map(allBooks.map((b) => [b.technologyId, b]));

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: `${book.title}: ${book.subtitle}`,
    author: { "@type": "Person", name: book.author },
    publisher: { "@type": "Organization", name: "Pareto2080" },
    inLanguage: "en",
    description: book.summary,
    url: absoluteUrl(`/books/${book.slug}/`),
    ...(book.pages ? { numberOfPages: book.pages } : {}),
    ...(book.freeDownload ? { isAccessibleForFree: true } : {}),
  };

  return (
    <>
      <header className="border-b border-line bg-surface">
        <Container className="py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Books", href: "/books/" }, { label: `${book.title}` }]} />
          <div className="grid items-start gap-10 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr]">
            <div className="mx-auto w-full max-w-[260px] md:max-w-none">
              <BookCover book={summary} priority />
            </div>
            <div>
              <AvailabilityBadge status={book.status} />
              <p className="eyebrow mt-5">Pareto Learning Series · Book {String(book.seriesNumber).padStart(2, "0")}</p>
              {category && (
                <p className="mt-2 text-sm text-ink-muted">
                  Category:{" "}
                  <Link href={`/categories/${category.id}/`} className="font-semibold text-brand-700 hover:underline">
                    {category.name}
                  </Link>
                </p>
              )}
              <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
                {book.title}: <span className="text-brand-700">{book.subtitle}</span>
              </h1>
              <p className="mt-2 text-ink-muted">by {book.author}</p>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted">{book.summary}</p>
              <p className="mt-4 max-w-2xl rounded-lg border border-line bg-white p-4 text-sm leading-relaxed text-ink-muted">
                <Info aria-hidden className="mr-2 inline h-4 w-4 -translate-y-px text-brand-600" />
                {status.description}
              </p>
              {assessment && (
                <div className="mt-5 max-w-2xl">
                  <AssessmentCallout info={assessment} />
                </div>
              )}
            </div>
          </div>
        </Container>
      </header>

      <Container className="grid gap-12 py-14 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-14">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-2xl font-bold">
              About this book
            </h2>
            <div className="mt-4 max-w-prose space-y-4 text-lg leading-relaxed text-ink-muted">
              {book.description.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <h3 className="mt-8 text-lg font-bold">Who it is for</h3>
            <p className="mt-2 max-w-prose leading-relaxed text-ink-muted">{book.audience}</p>
          </section>

          <section aria-labelledby="facts-heading">
            <h2 id="facts-heading" className="text-2xl font-bold">
              Book details
            </h2>
            <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
              {book.facts.map((fact) => (
                <div key={fact.label} className="bg-white p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{fact.label}</dt>
                  <dd className="mt-1 font-semibold text-navy">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="prereq-heading">
            <h2 id="prereq-heading" className="text-2xl font-bold">
              Prerequisites
            </h2>
            {prerequisites.length > 0 ? (
              <>
                <p className="mt-3 max-w-prose text-ink-muted">Learn these first, in this order:</p>
                <div className="mt-4">
                  <PathChain steps={prerequisites} />
                </div>
                <ul className="mt-5 space-y-2 text-sm text-ink-muted">
                  {prerequisites.map((p) => {
                    const prerequisiteBook = bookByTech.get(p.id);
                    return (
                      <li key={p.id}>
                        <span className="font-semibold text-navy">{p.name}</span>
                        {prerequisiteBook && (
                          <>
                            {" · "}
                            <Link href={`/books/${prerequisiteBook.slug}/`} className="font-semibold text-brand-700 hover:underline">
                              {prerequisiteBook.title}: {prerequisiteBook.subtitle}
                            </Link>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-5">
                  <ButtonLink href={`/learning-paths/${book.technologyId}/`} variant="secondary">
                    Mark what you already know
                    <ArrowRight aria-hidden className="h-4 w-4" />
                  </ButtonLink>
                </div>
              </>
            ) : (
              <p className="mt-3 max-w-prose text-ink-muted">
                None. {book.title} is where the learning path starts.
                {unlocks.length > 0 && ` It is the practical prerequisite for ${unlocks.map((u) => u.name).join(", ")}.`}
              </p>
            )}
          </section>

          <section aria-labelledby="outcomes-heading">
            <h2 id="outcomes-heading" className="text-2xl font-bold">
              {book.outcomesAreConfirmed ? "Learning outcomes" : "Planned focus"}
            </h2>
            <p className="mt-3 max-w-prose text-ink-muted">
              {book.outcomesAreConfirmed
                ? "By the end of the book you will be able to:"
                : "These topics are planned and may change before the book is finalised."}
            </p>
            <ul className="mt-5 space-y-3">
              {book.outcomes.map((o) => (
                <li key={o} className="flex gap-3">
                  <Check aria-hidden className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
                  <span className="max-w-prose text-ink">{o}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="chapters-heading">
            <h2 id="chapters-heading" className="text-2xl font-bold">
              Chapter highlights
            </h2>
            {book.chapters.length > 0 ? (
              <ol className="mt-5 divide-y divide-line rounded-xl border border-line bg-white">
                {book.chapters.map((c) => (
                  <li key={c.number} className="flex gap-4 p-4 sm:p-5">
                    <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-sm font-bold text-white">
                      {c.number}
                    </span>
                    <div>
                      <h3 className="font-bold text-navy">
                        <span className="sr-only">Chapter {c.number}: </span>
                        {c.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{c.highlight}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 max-w-prose text-ink-muted">The chapter outline will be published once the book is further along.</p>
            )}
          </section>

          {book.labs && (
            <section aria-labelledby="labs-heading">
              <h2 id="labs-heading" className="text-2xl font-bold">
                Hands-on labs
              </h2>
              <p className="mt-3 max-w-prose text-ink-muted">
                {book.labs.length} core labs and a capstone project, all run in a safe practice directory with synthetic data.
              </p>
              <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                {book.labs.map((lab, index) => (
                  <li key={lab} className="flex items-center gap-3 rounded-lg border border-line bg-white p-3.5">
                    <FlaskConical aria-hidden className="h-5 w-5 shrink-0 text-brand-600" />
                    <span className="text-sm">
                      <span className="font-semibold text-navy">Lab {index + 1}.</span> {lab}
                    </span>
                  </li>
                ))}
                <li className="flex items-center gap-3 rounded-lg border border-brand/40 bg-brand-50 p-3.5 sm:col-span-2">
                  <FlaskConical aria-hidden className="h-5 w-5 shrink-0 text-brand-600" />
                  <span className="text-sm">
                    <span className="font-semibold text-navy">Capstone.</span> Build an operational evidence pack for a fictional payments application.
                  </span>
                </li>
              </ol>
            </section>
          )}

          {book.publicationNotes && (
            <section aria-labelledby="status-heading" className="rounded-2xl border border-line bg-surface p-6">
              <h2 id="status-heading" className="text-xl font-bold">
                Publication status and testing
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-muted marker:text-brand-600">
                {book.publicationNotes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Download and purchase">
          <PurchasePanel book={book} />
        </aside>
      </Container>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
    </>
  );
}
