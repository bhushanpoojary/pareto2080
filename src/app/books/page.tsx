import { catalogue, toBookSummary } from "@/services/catalogue";
import { resolvePrerequisites } from "@/domain/prerequisites";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/Section";
import { BookBrowser } from "@/components/books/BookBrowser";

export const metadata = pageMetadata({
  title: "Books",
  description:
    "The Pareto Learning Series: concise technology books on Linux, Docker, Kubernetes and OpenShift, built around the essential 20%.",
  path: "/books/",
});

export default async function BooksPage() {
  const [books, graph, technologies] = await Promise.all([
    catalogue.listBooks(),
    catalogue.getGraph(),
    catalogue.listTechnologies(),
  ]);
  const names = new Map(technologies.map((t) => [t.id, t.name]));
  const prerequisitesByBook = Object.fromEntries(
    books.map((b) => [b.id, resolvePrerequisites(graph, b.technologyId).map((t) => names.get(t.id) ?? t.id)]),
  );

  return (
    <>
      <PageHeader eyebrow="The Pareto Learning Series" title="Books">
        Concise, hands-on books that teach the essential ideas first. Linux is author-approved and awaiting final publication checks; the books that follow are planned.
      </PageHeader>
      <Container className="py-12">
        <BookBrowser books={books.map(toBookSummary)} prerequisitesByBook={prerequisitesByBook} />
      </Container>
    </>
  );
}
