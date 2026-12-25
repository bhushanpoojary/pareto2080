import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, BadgeCheck, Download, SearchX } from "lucide-react";
import type { PublicCertificate } from "@/domain/assessment/api";
import { getAssessmentService } from "@/server/assessment";
import { AssessmentError } from "@/server/assessment/errors";
import { CERTIFICATE_DISCLAIMER } from "@/domain/assessment/copy";
import { formatCertificateDate } from "@/domain/assessment/format";
import { Container } from "@/components/ui/Container";
import { buttonClasses } from "@/components/ui/Button";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return pageMetadata({
    title: "Certificate verification",
    description: "Verification of a Pareto2080 Certificate of Achievement.",
    path: `/verify/${encodeURIComponent(id)}/`,
    noindex: true,
  });
}

type Lookup = { kind: "found"; certificate: PublicCertificate } | { kind: "missing" } | { kind: "unavailable" };

async function lookup(id: string): Promise<Lookup> {
  try {
    return { kind: "found", certificate: await getAssessmentService().getCertificate(id) };
  } catch (error) {
    if (error instanceof AssessmentError && error.code === "not_found") return { kind: "missing" };
    console.error("[verify] lookup failed", error);
    return { kind: "unavailable" };
  }
}

export default async function VerifyCertificatePage({ params }: Props) {
  const { id: rawId } = await params;
  const id = decodeURIComponent(rawId).toUpperCase();
  const result = await lookup(id);

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <p className="eyebrow">Certificate verification</p>

      {result.kind === "found" && <Found certificate={result.certificate} />}

      {result.kind === "missing" && (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-8">
          <SearchX aria-hidden className="h-8 w-8 text-ink-soft" />
          <h1 className="mt-3 text-3xl font-bold">Certificate not found</h1>
          <p className="mt-3 text-ink-muted">
            No certificate matches <span className="break-all font-mono font-semibold text-navy">{id}</span>. Check the ID for typing mistakes, or contact the person who shared it.
          </p>
          <Link href="/verify/" className={buttonClasses("secondary", "md", "mt-6")}>
            Try another ID
          </Link>
        </div>
      )}

      {result.kind === "unavailable" && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-8">
          <AlertTriangle aria-hidden className="h-8 w-8 text-amber-700" />
          <h1 className="mt-3 text-3xl font-bold">Verification is temporarily unavailable</h1>
          <p className="mt-3 text-ink-muted">We could not check this certificate right now. Please try again in a few minutes.</p>
        </div>
      )}

      <p className="mt-8 text-xs leading-relaxed text-ink-soft">{CERTIFICATE_DISCLAIMER}</p>
    </Container>
  );
}

function Found({ certificate }: { certificate: PublicCertificate }) {
  const valid = certificate.status === "valid";
  const rows = [
    ["Awarded to", certificate.learnerName],
    ["For", certificate.subjectTitle],
    ["Score", `${certificate.percent}% (${certificate.score} of ${certificate.total} correct; pass mark ${certificate.passMarkPercent}%)`],
    ["Completed on", formatCertificateDate(certificate.completedAt)],
    ["Issued by", `${certificate.issuerName}, Founder, Pareto2080`],
    ["Certificate ID", certificate.id],
  ] as const;

  return (
    <div className="mt-4">
      <div className={valid ? "rounded-2xl border border-emerald-300 bg-emerald-50 p-6 sm:p-8" : "rounded-2xl border border-red-300 bg-red-50 p-6 sm:p-8"}>
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          {valid ? <BadgeCheck aria-hidden className="h-9 w-9 text-emerald-600" /> : <AlertTriangle aria-hidden className="h-9 w-9 text-red-700" />}
          {valid ? "This certificate is genuine" : "This certificate has been revoked"}
        </h1>
        <p className="mt-3 text-ink-muted">
          {valid
            ? "Pareto2080 issued this Certificate of Achievement. The details below come from our records."
            : "Pareto2080 has withdrawn this certificate, so it should not be relied on."}
        </p>
      </div>

      <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 p-4 sm:grid-cols-[170px_1fr] sm:gap-4 sm:p-5">
            <dt className="text-sm font-semibold text-ink-soft">{label}</dt>
            <dd className="break-words font-semibold text-navy">{value}</dd>
          </div>
        ))}
      </dl>

      {valid && (
        <a href={`/api/certificates/${certificate.id}/pdf`} download className={buttonClasses("primary", "lg", "mt-8")}>
          <Download aria-hidden className="h-5 w-5" />
          Download the certificate (PDF)
        </a>
      )}
    </div>
  );
}
