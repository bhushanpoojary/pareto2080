import Link from "next/link";
import { ArrowRight, BookOpen, CheckSquare, Lock, Map } from "lucide-react";
import { catalogue } from "@/services/catalogue";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader, Section, SectionHeading } from "@/components/ui/Section";

export const metadata = pageMetadata({
  title: "Free Resources",
  description:
    "Free learning roadmaps and topic checklists for Linux, Docker, Kubernetes and OpenShift. No account needed.",
  path: "/free-resources/",
});

export default async function FreeResourcesPage() {
  const [resources, books] = await Promise.all([catalogue.listResources(), catalogue.listBooks()]);
  const roadmaps = resources.filter((r) => r.kind === "roadmap");
  const checklists = resources.filter((r) => r.kind === "checklist");
  const samples = books.filter((b) => b.sampleChapter);

  return (
    <>
      <PageHeader eyebrow="Free to use" title="Free Resources">
        Learning roadmaps, topic checklists and selected sample chapters are free to use, with no account or payment.
      </PageHeader>

      <Section labelledBy="checklists-heading">
        <SectionHeading title="Topic checklists" id="checklists-heading">
          Self-assessments you can tick off, print and revisit. Progress is stored only in your browser.
        </SectionHeading>
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {checklists.map((r) => (
            <ResourceItem key={r.id} icon={CheckSquare} title={r.title} body={r.summary} href={r.href} cta="Open checklist" />
          ))}
        </ul>
      </Section>

      <Section tone="surface" labelledBy="roadmaps-heading">
        <SectionHeading title="Learning roadmaps" id="roadmaps-heading">
          Prerequisite-ordered routes with an option to mark what you already know.
        </SectionHeading>
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {roadmaps.map((r) => (
            <ResourceItem key={r.id} icon={Map} title={r.title} body={r.summary} href={r.href} cta="Open roadmap" />
          ))}
        </ul>
      </Section>

      <Section labelledBy="samples-heading">
        <SectionHeading title="Sample chapters" id="samples-heading">
          Selected chapters will be free to read so you can judge a book before buying it.
        </SectionHeading>
        {samples.length > 0 ? (
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {samples.map((b) => (
              <ResourceItem
                key={b.id}
                icon={BookOpen}
                title={`${b.title}: ${b.sampleChapter!.title}`}
                body={`A free sample from ${b.title}: ${b.subtitle}.`}
                href={`/books/${b.slug}/`}
                cta="View book"
              />
            ))}
          </ul>
        ) : (
          <p className="mt-8 max-w-prose rounded-xl border border-line bg-surface p-6 text-ink-muted">
            No sample chapter has been published yet. The author will choose the first one, and it will appear here and on the book’s page.
          </p>
        )}
      </Section>

      <Container className="pb-20">
        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex gap-4">
            <Lock aria-hidden className="mt-1 h-6 w-6 shrink-0 text-brand-600" />
            <div>
              <h2 className="text-xl font-bold">About premium content</h2>
              <p className="mt-2 max-w-prose leading-relaxed text-ink-muted">
                Complete books and companion files will be premium, with course bundles possible later. They are not on sale yet. When they are, downloads will be delivered securely after purchase, not as public links.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}

function ResourceItem({
  icon: Icon,
  title,
  body,
  href,
  cta,
}: {
  icon: typeof Map;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <li className="group relative flex gap-4 rounded-2xl border border-line bg-white p-6 shadow-card transition-shadow hover:shadow-lift">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon aria-hidden className="h-5 w-5" />
      </span>
      <div>
        <h3 className="text-lg font-bold">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl">
            {title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
          {cta} <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </li>
  );
}
