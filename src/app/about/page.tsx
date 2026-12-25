import { ExternalLink, ShieldCheck, Target, Wrench } from "lucide-react";
import { site } from "@/data/site";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader, Section, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Pareto2080 is an educational publishing platform founded by Bhushan Poojary: focused technology books, prerequisite-aware learning paths and hands-on labs.",
  path: "/about/",
});

const values = [
  {
    icon: Target,
    title: "Focus over coverage",
    body: "We choose the ideas that support the widest range of real tasks and practise them well, instead of trying to document everything.",
  },
  {
    icon: Wrench,
    title: "Practice you can verify",
    body: "Labs use synthetic data in a safe practice directory, and each one ends with a way to check the result.",
  },
  {
    icon: ShieldCheck,
    title: "Honest by default",
    body: "We state what has been tested, what has not and what is still pending. The 80/20 idea is a prioritisation philosophy, not a promise of results.",
  },
];

export default function AboutPage() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.founder.name,
    jobTitle: "Software engineer, author and instructor",
    url: "https://www.bhushanpoojary.in/",
    sameAs: site.founder.links.map((l) => l.href),
  };

  return (
    <>
      <PageHeader eyebrow="About Pareto2080" title="Learn what matters.">
        Pareto2080 publishes focused technology books, practical learning roadmaps and hands-on exercises for people who want to learn the essentials first.
      </PageHeader>

      <Section labelledBy="mission-heading">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <SectionHeading title="Why Pareto2080 exists" id="mission-heading" />
            <div className="mt-5 max-w-prose space-y-4 text-lg leading-relaxed text-ink-muted">
              <p>
                Technology documentation is enormous. A learner starting with Docker, Kubernetes or OpenShift can spend weeks on details before discovering that a handful of Linux fundamentals would have made everything easier.
              </p>
              <p>
                Pareto2080 puts the vital few ideas first and shows how technologies depend on one another, so you can follow a clear route from the foundations to the platform you actually need.
              </p>
              <p>The name comes from the Pareto principle. We treat it as a way to decide what to teach first, not as a measured fact about any technology.</p>
            </div>
          </div>
          <ul className="space-y-6">
            {values.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-line bg-white p-6 shadow-card">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-ink-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="surface" labelledBy="founder-heading">
        <div className="grid items-start gap-10 lg:grid-cols-[auto_1fr]">
          <div aria-hidden className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-navy text-5xl font-extrabold text-white shadow-lift">
            BP
          </div>
          <div className="max-w-3xl">
            <p className="eyebrow">{site.founder.role}</p>
            <h2 id="founder-heading" className="mt-2 text-3xl font-bold">
              {site.founder.name}
            </h2>
            <div className="mt-4 space-y-4 text-lg leading-relaxed text-ink-muted">
              {site.founder.bio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className="mt-6 flex flex-wrap gap-3">
              {site.founder.links.map((link) => (
                <li key={link.href}>
                  <ButtonLink href={link.href} external variant="secondary">
                    {link.label}
                    <ExternalLink aria-hidden className="h-4 w-4" />
                  </ButtonLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Container className="py-16">
        <h2 className="text-2xl font-bold">How the books are made</h2>
        <p className="mt-4 max-w-prose leading-relaxed text-ink-muted">
          The author directs the concept and approves each book. Pareto2080 books include a disclosure of the AI tools that assisted drafting, code, formatting, testing or review, together with a plain statement of what has and has not been verified.
        </p>
      </Container>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />
    </>
  );
}
