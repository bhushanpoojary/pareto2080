import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";
import type { AssessmentInfo } from "@/domain/assessment/api";

/** Compact invitation to take the free assessment; shown on book and learning-path pages. */
export function AssessmentCallout({ info }: { info: AssessmentInfo }) {
  const { rules } = info;
  return (
    <div className="rounded-2xl border border-brand/30 bg-brand-50 p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Award aria-hidden className="h-5 w-5 text-brand-600" />
        Free assessment and certificate
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {rules.questionCount} questions, {rules.durationMinutes} minutes, {rules.passMarkPercent}% to pass. Retake as often as you like. Pass to download a free Certificate of Achievement (not an industry-accredited certification).
      </p>
      <Link
        href={`/assessments/${info.slug}/`}
        className="mt-4 inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"
      >
        Take the assessment <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </div>
  );
}
