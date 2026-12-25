"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Award, Download, ExternalLink, Loader2 } from "lucide-react";
import type { CertificateSummary } from "@/domain/assessment/api";
import { assessmentApi, ApiError } from "@/lib/assessment-client";
import { buttonClasses } from "@/components/ui/Button";
import { CERTIFICATE_DISCLAIMER } from "@/domain/assessment/copy";
import { LinkedInActions } from "./LinkedInActions";

interface CertificatePanelProps {
  attemptId: string;
  existing: CertificateSummary | undefined;
  subjectTitle: string;
  completedAt: string;
  onIssued: (certificate: CertificateSummary) => void;
}

/** Asks for the name to print, then issues the certificate through the server (which re-checks eligibility). */
export function CertificatePanel({ attemptId, existing, subjectTitle, completedAt, onIssued }: CertificatePanelProps) {
  const uid = useId();
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  useEffect(() => setOrigin(window.location.origin), []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      onIssued(await assessmentApi.issueCertificate(attemptId, name));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create the certificate. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (existing) {
    return (
      <section aria-labelledby="certificate-heading" className="rounded-2xl border border-brand/30 bg-brand-50 p-6 sm:p-8">
        <h2 id="certificate-heading" className="flex items-center gap-2 text-2xl font-bold">
          <Award aria-hidden className="h-7 w-7 text-brand-600" />
          Your certificate is ready
        </h2>
        <p className="mt-3 text-ink-muted">
          Issued to <strong className="text-navy">{existing.learnerName}</strong> for {subjectTitle}.
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Certificate ID: <span className="font-mono font-semibold text-navy">{existing.id}</span>
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={existing.pdfPath} download className={buttonClasses("primary", "lg")}>
            <Download aria-hidden className="h-5 w-5" />
            Download certificate (PDF)
          </a>
          <Link href={existing.verifyPath} className={buttonClasses("secondary", "lg")}>
            <ExternalLink aria-hidden className="h-5 w-5" />
            View verification page
          </Link>
        </div>
        {origin && (
          <div className="mt-3">
            <p className="mb-2 text-sm font-semibold text-navy">Share your achievement</p>
            <LinkedInActions
              verifyUrl={`${origin}${existing.verifyPath}`}
              certificateId={existing.id}
              subjectTitle={subjectTitle}
              completedAt={completedAt}
            />
          </div>
        )}
        <p className="mt-5 text-xs leading-relaxed text-ink-soft">{CERTIFICATE_DISCLAIMER}</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="certificate-heading" className="rounded-2xl border border-brand/30 bg-brand-50 p-6 sm:p-8">
      <h2 id="certificate-heading" className="flex items-center gap-2 text-2xl font-bold">
        <Award aria-hidden className="h-7 w-7 text-brand-600" />
        Get your free certificate
      </h2>
      <p className="mt-3 max-w-prose text-ink-muted">
        You passed. Enter the name to print on your Certificate of Achievement for {subjectTitle}. It is free and you can download it as a PDF.
      </p>

      <form onSubmit={submit} className="mt-6 max-w-lg space-y-4" noValidate>
        <div>
          <label htmlFor={`${uid}-name`} className="block text-sm font-semibold text-navy">
            Name on certificate
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={80}
            required
            aria-describedby={error ? `${uid}-error` : `${uid}-hint`}
            aria-invalid={error ? true : undefined}
            className="mt-1.5 w-full rounded-lg border border-navy/25 bg-white px-3.5 py-3 text-base"
          />
          <p id={`${uid}-hint`} className="mt-1.5 text-xs text-ink-soft">
            Latin letters, spaces, hyphens and apostrophes. Check the spelling: the name cannot be changed afterwards.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brand-600"
          />
          <span>
            I understand that my name, score and completion date will be shown on a public verification page for this certificate, which anyone with the link or QR code can open.
          </span>
        </label>

        {error && (
          <p id={`${uid}-error`} role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy || !agreed || name.trim().length < 2} className={buttonClasses("primary", "lg")}>
          {busy ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <Award aria-hidden className="h-5 w-5" />}
          {busy ? "Creating certificate…" : "Create my certificate"}
        </button>
      </form>
      <p className="mt-5 text-xs leading-relaxed text-ink-soft">{CERTIFICATE_DISCLAIMER}</p>
    </section>
  );
}
