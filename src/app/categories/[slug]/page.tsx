import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalogue, toBookSummary } from "@/services/catalogue";
import { booksInCategory } from "@/domain/categories";
import { resolvePrerequisites } from "@/domain/prerequisites";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { Section, SectionHeading } from "@/components/ui/Section";
import { BookCard } from "@/components/books/BookCard";
import { PathChain } from "@/components/learning/PathChain";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await catalogue.listCategories()).map((c) => ({ slug: c.id }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await catalogue.getCategoryBySlug(slug);
  if (!category) return {};
  return pageMetadata({
    title: category.name,
    description: category.summary,
    path: `/categories/${category.id}/`,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await catalogue.getCategoryBySlug(slug);
  if (!category) notFound();

  const [allBooks, graph, technologies] = await Promise.all([
    catalogue.listBooks(),
    catalogue.getGraph(),
    catalogue.listTechnologies(),
  ]);
  const books = booksInCategory(allBooks, category.id);
  const names = new Map(technologies.map((t) => [t.id, t.name]));
  const prerequisitesByBook = Object.fromEntries(
    books.map((b) => [b.id, resolvePrerequisites(graph, b.technologyId).map((t) => names.get(t.id) ?? t.id)]),
  );
  const target = category.pathTargetId && graph.has(category.pathTargetId) ? graph.get(category.pathTargetId) : undefined;
  const route = target ? [...resolvePrerequisites(graph, target.id), target] : [];

  return (
    <>
      <header className="border-b border-line bg-surface">
        <Container className="py-12 sm:py-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Categories", href: "/categories/" }, { label: category.name }]} />
          <p className="eyebrow">
            {books.length} {books.length === 1 ? "book" : "books"}
            {category.levelLabel ? ` · ${category.levelLabel}` : ""}
          </p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">{category.name}</h1>
          <div className="mt-5 max-w-2xl space-y-4 text-lg leading-relaxed text-ink-muted">
            {category.description.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Container>
      </header>

      <Section labelledBy="books-heading">
        <SectionHeading title="Books in this category" id="books-heading">
          In learning order. Each book page states exactly what is available and what has been tested.
        </SectionHeading>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={toBookSummary(book)}
              prerequisiteNames={prerequisitesByBook[book.id]}
            />
          ))}
        </div>
      </Section>

      {target && (
        <Section tone="surface" labelledBy="path-heading">
          <SectionHeading eyebrow="Learning path" title={`Path to ${target.name}`} id="path-heading">
            The same books as an ordered route. Mark what you already know and the plan shows only the steps that remain.
          </SectionHeading>
          <div className="mt-8">
            <PathChain steps={route} />
          </div>
          <div className="mt-8">
            <ButtonLink href={`/learning-paths/${target.id}/`}>Open the learning path</ButtonLink>
          </div>
        </Section>
      )}
    </>
  );
}
