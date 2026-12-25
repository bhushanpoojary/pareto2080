import Link from "next/link";
import { ArrowRight, BookMarked, Compass, Download, GitBranch, ListChecks, Target, Users } from "lucide-react";
import { catalogue, toBookSummary } from "@/services/catalogue";
import { resolvePrerequisites } from "@/domain/prerequisites";
import { site } from "@/data/site";
import { pageMetadata, jsonLd } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Section, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { BookCard } from "@/components/books/BookCard";
import { BookCover } from "@/components/books/BookCover";
import { AvailabilityBadge } from "@/components/books/AvailabilityBadge";
import { TechSearchBox } from "@/components/search/TechSearchBox";
import { PathChain } from "@/components/learning/PathChain";
import { ParetoDiagram } from "@/components/learning/ParetoDiagram";

export const metadata = pageMetadata({
  title: `${site.name} — ${site.tagline}`,
  description: site.description,
  path: "/",
});

const principles = [
  {
    icon: Target,
    title: "Prioritise ruthlessly",
    body: "Identify the small set of concepts that supports the widest range of real tasks, and teach those first.",
  },
  {
    icon: ListChecks,
    title: "Practise, then verify",
    body: "Every idea comes with a hands-on lab and a checkpoint, so you confirm what you can do rather than what you read.",
  },
  {
    icon: GitBranch,
    title: "Build in the right order",
    body: "Technologies depend on each other. Pareto2080 shows what to learn first so each step feels like a natural next one.",
  },
];

export default async function HomePage() {
  const [books, technologies, graph, resources] = await Promise.all([
    catalogue.listBooks(),
    catalogue.listTechnologies(),
    catalogue.getGraph(),
    catalogue.listResources(),
  ]);

  const summaries = books.map(toBookSummary);
  const freeBook = books.find((b) => b.freeDownload);
  const [flagship, ...upcoming] = summaries;
  const techName = new Map(technologies.map((t) => [t.id, t.name]));
  const journey = [...resolvePrerequisites(graph, "openshift"), graph.get("openshift")];
  const featuredResources = resources.filter((r) => r.kind === "checklist").slice(0, 2);

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
  };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden className="grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_30%_20%,black,transparent_75%)]" />
        <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:py-24">
          <div>
            <p className="eyebrow !text-blue-200">Technology books · Learning paths · Hands-on labs</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] !text-white sm:text-6xl">
              Master the essential <span className="text-blue-300">20%.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-blue-100 sm:text-xl">
              Focused technology books, practical learning roadmaps and hands-on exercises designed to help you learn what matters.
            </p>

            <div className="mt-8 max-w-xl">
              <TechSearchBox technologies={technologies} onDark />
              <p className="mt-3 text-sm text-blue-200">
                Popular:{" "}
                {technologies.map((t, i) => (
                  <span key={t.id}>
                    <Link href={`/search/?q=${encodeURIComponent(t.name)}`} className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                      {t.name}
                    </Link>
                    {i < technologies.length - 1 ? ", " : ""}
                  </span>
                ))}
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/books/" size="lg" className="!bg-white !text-navy hover:!bg-blue-50">
                <BookMarked aria-hidden className="h-5 w-5" />
                Explore Books
              </ButtonLink>
              <ButtonLink href="/learning-paths/" size="lg" variant="onDark">
                <Compass aria-hidden className="h-5 w-5" />
                Explore Learning Paths
              </ButtonLink>
            </div>
          </div>

          {flagship && (
            <div className="mx-auto w-full max-w-[300px] lg:max-w-[340px]">
              <Link href={`/books/${flagship.slug}/`} aria-label={`${flagship.title}: ${flagship.subtitle} — view book details`} className="block rotate-1 transition-transform duration-300 hover:rotate-0">
                <BookCover book={flagship} priority />
              </Link>
              <div className="mt-5 flex justify-center">
                <AvailabilityBadge status={flagship.status} />
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Featured books */}
      <Section labelledBy="featured-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="The Pareto Learning Series" title="Featured books" id="featured-heading">
            One excellent book at a time. Linux comes first, as the practical foundation for containers and cloud platforms.
          </SectionHeading>
          <Link href="/books/" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            View all books <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {flagship && <BookCard book={flagship} />}
          {upcoming.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              prerequisiteNames={resolvePrerequisites(graph, book.technologyId).map((t) => techName.get(t.id) ?? t.id)}
            />
          ))}
        </div>
      </Section>

      {/* Philosophy */}
      <Section tone="surface" labelledBy="philosophy-heading">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <SectionHeading eyebrow="Our philosophy" title="Learn the vital few before the trivial many" id="philosophy-heading">
              The Pareto principle suggests that a small share of causes often produces a large share of results. We use it as a way to decide what to teach first.
            </SectionHeading>
            <ul className="mt-8 space-y-6">
              {principles.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card">
                    <Icon aria-hidden className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="mt-1 text-ink-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 rounded-xl border border-line bg-white p-4 text-sm leading-relaxed text-ink-muted">
              <strong className="text-navy">A note on the numbers.</strong> “20%” and “80%” describe a teaching priority, not a measured share of any technology and not a guaranteed learning outcome.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
            <ParetoDiagram />
          </div>
        </div>
      </Section>

      {/* Journeys */}
      <Section tone="navy" labelledBy="journey-heading">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.5fr]">
          <SectionHeading eyebrow="Prerequisite-aware journeys" title="Know what to learn first" id="journey-heading" onDark>
            Searching for OpenShift? We show you the route: Linux, then Docker, then Kubernetes. Mark what you already know and get only the steps that remain.
          </SectionHeading>
          <div>
            <PathChain steps={journey} onDark />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/learning-paths/openshift/" variant="onDark" size="lg" className="!bg-white !text-navy hover:!bg-blue-50">
                Plan your path to OpenShift
              </ButtonLink>
              <ButtonLink href="/learning-paths/" variant="onDark" size="lg">
                All learning paths
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      {/* Free resources */}
      <Section labelledBy="free-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Free to use" title="Free learning resources" id="free-heading">
            Free books, roadmaps and topic checklists need no account. Premium editions and course bundles may follow later.
          </SectionHeading>
          <Link href="/free-resources/" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            All free resources <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {freeBook?.freeDownload && (
            <ResourceCard icon={Download} title={`${freeBook.title} — free PDF`} body={freeBook.freeDownload.note} href={`/books/${freeBook.slug}/`} cta="Get the book" />
          )}
          <ResourceCard icon={Compass} title="Learning roadmaps" body="See the ordered route to Docker, Kubernetes or OpenShift and tick what you already know." href="/learning-paths/" cta="Browse roadmaps" />
          {featuredResources.slice(0, 1).map((r) => (
            <ResourceCard key={r.id} icon={ListChecks} title={r.title} body={r.summary} href={r.href} cta="Open checklist" />
          ))}
        </ul>
      </Section>

      {/* Author */}
      <Section tone="surface" labelledBy="author-heading">
        <div className="grid items-center gap-10 lg:grid-cols-[auto_1fr]">
          <div aria-hidden className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-navy text-5xl font-extrabold text-white shadow-lift">
            BP
          </div>
          <div className="max-w-3xl">
            <p className="eyebrow">Meet the author</p>
            <h2 id="author-heading" className="mt-2 text-3xl font-bold">
              {site.founder.name}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{site.founder.bio[0]}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/about/" variant="secondary">
                <Users aria-hidden className="h-4 w-4" />
                About Pareto2080
              </ButtonLink>
              <ButtonLink href="/contact/" variant="ghost">
                Get in touch
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(website) }} />
    </>
  );
}

function ResourceCard({
  icon: Icon,
  title,
  body,
  href,
  cta,
}: {
  icon: typeof Compass;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <li className="group relative flex flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition-shadow hover:shadow-lift">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon aria-hidden className="h-5 w-5" />
      </span>
      <h3 className="mt-4 text-lg font-bold">
        <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl">
          {title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{body}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
        {cta} <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </li>
  );
}
