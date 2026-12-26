import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { catalogue } from "@/services/catalogue";
import { booksInCategory } from "@/domain/categories";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/Section";

export const metadata = pageMetadata({
  title: "Categories",
  description:
    "Browse Pareto2080 books by subject area. DevOps & Cloud Native covers Linux, Docker, Kubernetes and OpenShift.",
  path: "/categories/",
});

export default async function CategoriesPage() {
  const [categories, books] = await Promise.all([catalogue.listCategories(), catalogue.listBooks()]);

  return (
    <>
      <PageHeader eyebrow="Browse by subject" title="Categories">
        Books are grouped by subject area. A category appears here once its first book is ready, so there are no empty shelves.
      </PageHeader>
      <Container className="py-12">
        <ul className="grid gap-6 md:grid-cols-2">
          {categories.map((category) => {
            const count = booksInCategory(books, category.id).length;
            return (
              <li
                key={category.id}
                className="group relative rounded-2xl border border-line bg-white p-7 shadow-card transition-shadow hover:shadow-lift"
              >
                <BookOpen aria-hidden className="h-7 w-7 text-brand-600" />
                <h2 className="mt-4 text-2xl font-bold">
                  <Link
                    href={`/categories/${category.id}/`}
                    className="after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-brand"
                  >
                    {category.name}
                  </Link>
                </h2>
                <p className="mt-2 text-sm font-semibold text-brand-700">
                  {count} {count === 1 ? "book" : "books"}
                  {category.levelLabel ? ` · ${category.levelLabel}` : ""}
                </p>
                <p className="mt-3 leading-relaxed text-ink-muted">{category.summary}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                  View category
                  <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
