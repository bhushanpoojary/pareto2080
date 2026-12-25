import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { catalogue, toBookSummary } from "@/services/catalogue";
import { resolvePrerequisites } from "@/domain/prerequisites";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader, Section, SectionHeading } from "@/components/ui/Section";
import { PathPlanner } from "@/components/learning/PathPlanner";
import { PathChain } from "@/components/learning/PathChain";

export const metadata = pageMetadata({
  title: "Learning Paths",
  description:
    "Prerequisite-aware learning paths: see what to learn first for Docker, Kubernetes and OpenShift, mark what you already know and follow the remaining steps in order.",
  path: "/learning-paths/",
});

export default async function LearningPathsPage() {
  const [technologies, books, graph] = await Promise.all([
    catalogue.listTechnologies(),
    catalogue.listBooks(),
    catalogue.getGraph(),
  ]);
  const summaries = books.map(toBookSummary);

  return (
    <>
      <PageHeader eyebrow="Prerequisite-aware learning" title="Learning Paths">
        Technologies build on each other. Choose a destination, mark what you already understand and get the remaining steps in the right order.
      </PageHeader>

      <Section labelledBy="destinations-heading">
        <SectionHeading title="Choose a destination" id="destinations-heading">
          Every path is generated from the same prerequisite map, so shared foundations are never repeated.
        </SectionHeading>
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {technologies.map((tech) => {
            const route = [...resolvePrerequisites(graph, tech.id), tech];
            return (
              <li key={tech.id} className="group relative rounded-2xl border border-line bg-white p-6 shadow-card transition-shadow hover:shadow-lift">
                <h3 className="text-xl font-bold">
                  <Link href={`/learning-paths/${tech.id}/`} className="after:absolute after:inset-0 after:rounded-2xl">
                    {tech.prerequisites.length > 0 ? `Path to ${tech.name}` : `Start with ${tech.name}`}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{tech.summary}</p>
                <p className="mt-4 text-sm font-semibold text-navy">{route.map((t) => t.name).join(" → ")}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                  Open path <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section tone="surface" labelledBy="flagship-heading">
        <SectionHeading eyebrow="Flagship journey" title="Linux to OpenShift" id="flagship-heading">
          The full Pareto2080 route. Tick the technologies you already understand and the plan updates instantly.
        </SectionHeading>
        <div className="mt-8">
          <PathChain steps={[...resolvePrerequisites(graph, "openshift"), graph.get("openshift")]} />
        </div>
        <div className="mt-8">
          <PathPlanner targetId="openshift" technologies={technologies} books={summaries} headingLevel={3} />
        </div>
      </Section>

      <Container className="py-14">
        <h2 className="text-2xl font-bold">More subjects</h2>
        <p className="mt-3 max-w-prose text-ink-muted">
          The prerequisite map is designed to grow. Java, Spring Boot, .NET, Azure, Python and system design are being considered for the future; none is scheduled yet, and nothing here should be read as a release promise.
        </p>
      </Container>
    </>
  );
}
