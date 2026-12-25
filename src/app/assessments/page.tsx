import Link from "next/link";
import { ArrowRight, Award, Clock, ListChecks, RotateCcw } from "lucide-react";
import { catalogue } from "@/services/catalogue";
import { listAssessmentInfos } from "@/server/assessment/catalog";
import { CERTIFICATE_DISCLAIMER } from "@/domain/assessment/copy";
import { Container } from "@/components/ui/Container";
import { PageHeader, Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Assessments and Certificates",
  description:
    "Free 25-question assessments for each Pareto2080 book, with unlimited retakes and a free downloadable certificate of achievement when you pass.",
  path: "/assessments/",
});

export default async function AssessmentsPage() {
  const [books, infos] = await Promise.all([catalogue.listBooks(), listAssessmentInfos()]);
  const bySubject = new Map(infos.filter((i) => i.subject.type === "book").map((i) => [i.subject.href, i]));

  return (
    <>
      <PageHeader eyebrow="Test what you learned" title="Assessments and Certificates">
        Check your understanding with a free assessment for each book. Pass and download a Certificate of Achievement with a public verification link.
      </PageHeader>

      <Section labelledBy="assessments-heading">
        <h2 id="assessments-heading" className="sr-only">
          Available assessments
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {books.map((book) => {
            const info = bySubject.get(`/books/${book.slug}/`);
            return (
              <li key={book.id} className="relative flex flex-col rounded-2xl border border-line bg-white p-6 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-bold">
                    {info ? (
                      <Link href={`/assessments/${info.slug}/`} className="after:absolute after:inset-0 after:rounded-2xl">
                        {book.title}: {book.subtitle}
                      </Link>
                    ) : (
                      <>
                        {book.title}: {book.subtitle}
                      </>
                    )}
                  </h3>
                  <Badge tone={info ? "success" : "neutral"}>{info ? "Available" : "With the book"}</Badge>
                </div>
                {info ? (
                  <>
                    <ul className="mt-4 grid gap-2 text-sm text-ink-muted">
                      <li className="flex items-center gap-2">
                        <ListChecks aria-hidden className="h-4 w-4 text-brand-600" /> {info.rules.questionCount} multiple-choice questions
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock aria-hidden className="h-4 w-4 text-brand-600" /> {info.rules.durationMinutes} minutes, {info.rules.passMarkPercent}% to pass
                      </li>
                      <li className="flex items-center gap-2">
                        <RotateCcw aria-hidden className="h-4 w-4 text-brand-600" /> Free, unlimited retakes
                      </li>
                      <li className="flex items-center gap-2">
                        <Award aria-hidden className="h-4 w-4 text-brand-600" /> Free certificate when you pass
                      </li>
                    </ul>
                    <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-brand-700">
                      Start the assessment <ArrowRight aria-hidden className="h-4 w-4" />
                    </span>
                  </>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                    The assessment for this book will be published together with the book.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Section>

      <Container className="pb-20">
        <div className="rounded-2xl border border-line bg-surface p-6 text-sm leading-relaxed text-ink-muted">
          <h2 className="text-base font-bold text-navy">About the certificates</h2>
          <p className="mt-2 max-w-prose">{CERTIFICATE_DISCLAIMER} Each certificate carries a unique ID and a QR code that opens a public page confirming that it is genuine.</p>
        </div>
      </Container>
    </>
  );
}
