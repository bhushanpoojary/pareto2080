import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalogue } from "@/services/catalogue";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Checklist } from "@/components/learning/Checklist";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await catalogue.listChecklists()).map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const checklist = await catalogue.getChecklistBySlug(slug);
  if (!checklist) return {};
  return pageMetadata({
    title: checklist.title,
    description: checklist.summary,
    path: `/free-resources/${checklist.slug}/`,
  });
}

export default async function ChecklistPage({ params }: Props) {
  const { slug } = await params;
  const [checklist, technologies, books] = await Promise.all([
    catalogue.getChecklistBySlug(slug),
    catalogue.listTechnologies(),
    catalogue.listBooks(),
  ]);
  if (!checklist) notFound();

  const tech = technologies.find((t) => t.id === checklist.technologyId);
  const book = books.find((b) => b.technologyId === checklist.technologyId);

  return (
    <>
      <header className="border-b border-line bg-surface">
        <Container className="py-12 sm:py-16">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Free Resources", href: "/free-resources/" },
              { label: checklist.title },
            ]}
          />
          <p className="eyebrow">Free checklist</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">{checklist.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">{checklist.summary}</p>
        </Container>
      </header>

      <Container className="max-w-3xl py-10">
        <Checklist checklist={checklist} />
        <div className="no-print mt-10 rounded-xl border border-line bg-surface p-5 text-sm text-ink-muted">
          {book && (
            <p>
              Related book:{" "}
              <Link href={`/books/${book.slug}/`} className="font-semibold text-brand-700 hover:underline">
                {book.title}: {book.subtitle}
              </Link>
              .{" "}
            </p>
          )}
          {tech && (
            <p className={book ? "mt-2" : undefined}>
              <Link href={`/learning-paths/${tech.id}/`} className="font-semibold text-brand-700 hover:underline">
                See the learning path for {tech.name}
              </Link>
              .
            </p>
          )}
        </div>
      </Container>
    </>
  );
}
