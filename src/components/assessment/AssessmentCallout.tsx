import Link from "next/link";
import { ArrowRight, Award } from "lucide-react";
import type { AssessmentInfo } from "@/domain/assessment/api";

/** Prominent invitation to take the free assessment; sits next to the book cover and on learning-path pages. */
export function AssessmentCallout({ info }: { info: AssessmentInfo }) {
  const { rules } = info;
  return (
    <Link
      href={`/assessments/${info.slug}/`}
      className="group flex items-start gap-4 rounded-2xl border-2 border-brand bg-white p-4 shadow-card transition-shadow hover:shadow-lift sm:p-5"
    >
      <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
        <Award className="h-6 w-6" />
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-bold leading-tight text-navy">Free assessment and certificate</span>
        <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
          {rules.questionCount} questions, {rules.durationMinutes} minutes, {rules.passMarkPercent}% to pass. Free retakes. Pass to download a free Certificate of Achievement.
        </span>
        <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
          Take the assessment
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}
