"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Clock, RotateCcw, XCircle } from "lucide-react";
import type { AttemptResult, CertificateSummary } from "@/domain/assessment/api";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { CertificatePanel } from "./CertificatePanel";
import { ReviewList } from "./ReviewList";

interface ResultsViewProps {
  result: AttemptResult;
  subjectTitle: string;
  onRetake: () => void;
  retaking: boolean;
  onCertificateIssued: (certificate: CertificateSummary) => void;
}

export function ResultsView({ result, subjectTitle, onRetake, retaking, onCertificateIssued }: ResultsViewProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { rules } = result;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="space-y-12">
      <section
        aria-labelledby="result-heading"
        className={cn(
          "rounded-2xl border p-6 sm:p-8",
          result.passed ? "border-emerald-300 bg-emerald-50" : "border-line bg-surface",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 id="result-heading" ref={headingRef} tabIndex={-1} className="flex items-center gap-2 text-3xl font-bold focus:outline-none">
              {result.passed ? (
                <CheckCircle2 aria-hidden className="h-8 w-8 text-emerald-600" />
              ) : (
                <XCircle aria-hidden className="h-8 w-8 text-slate-500" />
              )}
              {result.passed ? "You passed" : "Not passed this time"}
            </h2>
            <p className="mt-3 text-lg text-ink">
              You answered <strong>{result.score}</strong> of <strong>{result.total}</strong> correctly.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              The pass mark is {rules.passMarkPercent}% ({rules.requiredCorrect} correct answers).
              {!result.passed &&
                ` You were ${rules.requiredCorrect - result.score} ${rules.requiredCorrect - result.score === 1 ? "answer" : "answers"} short. Review the explanations below and retake it for free whenever you like.`}
            </p>
          </div>
          <div className="text-center" aria-label={`Score ${result.percent} percent`}>
            <p className="text-5xl font-extrabold text-navy">{result.percent}%</p>
            <p className="mt-1 text-sm text-ink-soft">
              {result.score}/{result.total}
            </p>
          </div>
        </div>

        {!result.withinTime && (
          <p className="mt-5 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
            <Clock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            This attempt was submitted after the {rules.durationMinutes}-minute limit, so it cannot earn a certificate. Retake it for free to try again within the time.
          </p>
        )}

        <div className="mt-6">
          <Button variant={result.passed ? "secondary" : "primary"} size="lg" onClick={onRetake} disabled={retaking}>
            <RotateCcw aria-hidden className="h-5 w-5" />
            {retaking ? "Starting…" : "Retake the assessment"}
          </Button>
          <p className="mt-2 text-xs text-ink-soft">Retakes are free and unlimited. Questions and answer order are shuffled each time.</p>
        </div>
      </section>

      {result.eligibleForCertificate && (
        <CertificatePanel
          attemptId={result.attemptId}
          existing={result.certificate}
          subjectTitle={subjectTitle}
          completedAt={result.submittedAt}
          onIssued={onCertificateIssued}
        />
      )}

      <ReviewList review={result.review} />
    </div>
  );
}
