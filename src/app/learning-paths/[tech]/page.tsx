import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalogue, toBookSummary } from "@/services/catalogue";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PathPlanner } from "@/components/learning/PathPlanner";
import { BookCard } from "@/components/books/BookCard";
import { AssessmentCallout } from "@/components/assessment/AssessmentCallout";
import { findAssessmentFor } from "@/server/assessment/catalog";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await catalogue.listTechnologies()).map((t) => ({ tech: t.id }));
}

type Props = { params: Promise<{ tech: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tech: id } = await params;
  const tech = await catalogue.getTechnology(id);
  if (!tech) return {};
  const title = tech.prerequisites.length > 0 ? `Learning path to ${tech.name}` : `Start learning ${tech.name}`;
  return pageMetadata({
    title,
    description:
      tech.prerequisites.length > 0
        ? `What to learn before ${tech.name}, in order. Mark what you already know and see the remaining prerequisites. ${tech.summary}`
        : `${tech.summary} No prerequisites; see what it unlocks next.`,
    path: `/learning-paths/${tech.id}/`,
  });
}

export default async function LearningPathPage({ params }: Props) {
  const { tech: id } = await params;
  const [tech, graph, technologies, books, resources, assessment] = await Promise.all([
    catalogue.getTechnology(id),
    catalogue.getGraph(),
    catalogue.listTechnologies(),
    catalogue.listBooks(),
    catalogue.listResources(),
    findAssessmentFor("path", id),
  ]);
  if (!tech) notFound();

  const book = books.find((b) => b.technologyId === tech.id);
  const unlocks = graph.directDependents(tech.id);
  const checklists = resources.filter((r) => r.kind === "checklist" && r.technologyIds.includes(tech.id));

  return (
    <>
      <header className="border-b border-line bg-surface">
        <Container className="py-12 sm:py-16">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Learning Paths", href: "/learning-paths/" }, { label: tech.name }]}
          />
          <p className="eyebrow">Learning path</p>
          <h1 className="mt-2 text-4xl font-bold sm:text-5xl">
            {tech.prerequisites.length > 0 ? `The path to ${tech.name}` : `Start with ${tech.name}`}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">{tech.summary}</p>
        </Container>
      </header>

      <Container className="grid gap-12 py-12 lg:grid-cols-[1fr_320px]">
        <PathPlanner targetId={tech.id} technologies={technologies} books={books.map(toBookSummary)} />

        <aside className="space-y-8">
          {assessment && <AssessmentCallout info={assessment} />}
          {book && (
            <div>
              <h2 className="mb-4 text-lg font-bold">The book</h2>
              <BookCard book={toBookSummary(book)} />
            </div>
          )}
          {unlocks.length > 0 && (
            <div>
              <h2 className="text-lg font-bold">What it unlocks</h2>
              <ul className="mt-3 space-y-2">
                {unlocks.map((u) => (
                  <li key={u.id}>
                    <Link href={`/learning-paths/${u.id}/`} className="font-semibold text-brand-700 hover:underline">
                      {u.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {checklists.length > 0 && (
            <div>
              <h2 className="text-lg font-bold">Free checklist</h2>
              <ul className="mt-3 space-y-2">
                {checklists.map((c) => (
                  <li key={c.id}>
                    <Link href={c.href} className="font-semibold text-brand-700 hover:underline">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}
