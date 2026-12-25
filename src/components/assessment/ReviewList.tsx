"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { ReviewItem } from "@/domain/assessment/api";
import { cn } from "@/lib/cn";

/** Post-submission review: what you chose, the correct answer and why. Incorrect answers first by default. */
export function ReviewList({ review }: { review: readonly ReviewItem[] }) {
  const incorrect = review.filter((r) => !r.isCorrect);
  const [showAll, setShowAll] = useState(incorrect.length === 0);
  const visible = showAll ? review : incorrect;

  return (
    <section aria-labelledby="review-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="review-heading" className="text-2xl font-bold">
            Review your answers
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {incorrect.length === 0
              ? "Every answer was correct."
              : `${incorrect.length} incorrect ${incorrect.length === 1 ? "answer" : "answers"}, with explanations.`}
          </p>
        </div>
        {incorrect.length > 0 && (
          <button
            type="button"
            role="switch"
            aria-checked={showAll}
            onClick={() => setShowAll((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-navy/20 px-3.5 py-2 text-sm font-semibold text-navy hover:border-navy/50"
          >
            <span aria-hidden className={cn("relative h-5 w-9 rounded-full transition-colors", showAll ? "bg-brand-600" : "bg-slate-300")}>
              <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", showAll ? "left-[18px]" : "left-0.5")} />
            </span>
            Show all questions
          </button>
        )}
      </div>

      <ol className="mt-6 space-y-5">
        {visible.map((item) => (
          <li key={item.questionId} className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
            <div className="flex items-start gap-3">
              {item.isCorrect ? (
                <CheckCircle2 aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              ) : (
                <XCircle aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-red-600" />
              )}
              <div className="min-w-0">
                <h3 className="font-bold leading-snug text-navy">
                  <span className="sr-only">{item.isCorrect ? "Correct. " : "Incorrect. "}</span>
                  {item.number}. {item.prompt}
                </h3>

                <ul className="mt-4 space-y-2">
                  {item.options.map((option) => {
                    const isCorrect = option.id === item.correct;
                    const isSelected = option.id === item.selected;
                    return (
                      <li
                        key={option.id}
                        className={cn(
                          "rounded-lg border px-3.5 py-2.5 text-sm",
                          isCorrect && "border-emerald-300 bg-emerald-50 text-emerald-950",
                          isSelected && !isCorrect && "border-red-300 bg-red-50 text-red-950",
                          !isCorrect && !isSelected && "border-line text-ink-muted",
                        )}
                      >
                        <span className="font-semibold">{option.id}.</span> {option.text}
                        {isCorrect && <span className="ml-2 font-semibold"> (correct answer{isSelected ? ", your answer" : ""})</span>}
                        {isSelected && !isCorrect && <span className="ml-2 font-semibold"> (your answer)</span>}
                      </li>
                    );
                  })}
                </ul>
                {item.selected === null && <p className="mt-2 text-sm font-medium text-red-800">You did not answer this question.</p>}

                <p className="mt-4 rounded-lg bg-surface p-3.5 text-sm leading-relaxed text-ink">
                  <span className="font-semibold text-navy">Explanation. </span>
                  {item.explanation}
                  {item.reference && <span className="text-ink-soft"> ({item.reference})</span>}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
