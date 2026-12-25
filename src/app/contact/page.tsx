import { ExternalLink, Mail } from "lucide-react";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Contact Pareto2080 with questions, feedback or corrections, or to ask about release news.",
  path: "/contact/",
});

const topics = [
  { label: "Question or feedback", subject: "Question or feedback" },
  { label: "Report a correction in a book or lab", subject: "Correction report" },
  { label: "Ask for release news", subject: "Release news" },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="Get in touch">
        Questions, feedback, corrections or interest in upcoming books are all welcome. Email is the best way to reach us.
      </PageHeader>
      <Container className="grid gap-10 py-14 lg:grid-cols-2">
        <section aria-labelledby="email-heading" className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h2 id="email-heading" className="flex items-center gap-2 text-xl font-bold">
            <Mail aria-hidden className="h-5 w-5 text-brand-600" />
            Email
          </h2>
          <p className="mt-3 text-ink-muted">Write to us at:</p>
          <p className="mt-1 break-all text-lg font-semibold text-navy">
            <a href={`mailto:${site.contact.email}`} className="hover:text-brand-700 hover:underline">
              {site.contact.email}
            </a>
          </p>
          <p className="mt-6 text-sm font-semibold text-navy">Start a message about:</p>
          <ul className="mt-3 flex flex-col gap-3">
            {topics.map((topic) => (
              <li key={topic.label}>
                <ButtonLink
                  href={`mailto:${site.contact.email}?subject=${encodeURIComponent(topic.subject)}`}
                  external
                  variant="secondary"
                  className="w-full justify-start"
                >
                  {topic.label}
                </ButtonLink>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink-soft">This opens your email application. We do not collect messages through this website.</p>
        </section>

        <section aria-labelledby="elsewhere-heading" className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 id="elsewhere-heading" className="text-xl font-bold">
            Elsewhere
          </h2>
          <p className="mt-3 text-ink-muted">Learn more about the author:</p>
          <ul className="mt-4 space-y-3">
            {site.founder.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-brand-700 hover:underline"
                >
                  {link.label}
                  <ExternalLink aria-hidden className="h-4 w-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
