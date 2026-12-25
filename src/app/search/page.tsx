import { Suspense } from "react";
import { catalogue, toBookSummary } from "@/services/catalogue";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { SearchExperience } from "@/components/search/SearchExperience";

export const metadata = pageMetadata({
  title: "Search",
  description: "Search Pareto2080 for a technology and see its books, free resources and recommended prerequisites.",
  path: "/search/",
  noindex: true,
});

export default async function SearchPage() {
  const [technologies, books, resources] = await Promise.all([
    catalogue.listTechnologies(),
    catalogue.listBooks(),
    catalogue.listResources(),
  ]);

  return (
    <Suspense fallback={<Container className="py-14 text-ink-muted">Loading search…</Container>}>
      <SearchExperience snapshot={{ technologies, books: books.map(toBookSummary), resources }} />
    </Suspense>
  );
}
