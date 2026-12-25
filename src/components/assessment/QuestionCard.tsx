"use client";

import { forwardRef } from "react";
import type { PublicQuestion } from "@/domain/assessment/types";

interface QuestionCardProps {
  question: PublicQuestion;
  total: number;
  selected: string | undefined;
  onSelect: (optionId: string) => void;
}

/** One multiple-choice question as an accessible radio group. */
export const QuestionCard = forwardRef<HTMLHeadingElement, QuestionCardProps>(function QuestionCard(
  { question, total, selected, onSelect },
  headingRef,
) {
  const legendId = `question-${question.id}`;
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <p className="eyebrow">
        Question {question.number} of {total}
      </p>
      <h2 id={legendId} ref={headingRef} tabIndex={-1} className="mt-2 text-xl font-bold leading-snug focus:outline-none sm:text-2xl">
        {question.prompt}
      </h2>

      <div role="radiogroup" aria-labelledby={legendId} className="mt-6 space-y-3">
        {question.options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-navy/15 bg-white p-4 transition-colors hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-brand-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand"
          >
            <input
              type="radio"
              name={`q-${question.id}`}
              value={option.id}
              checked={selected === option.id}
              onChange={() => onSelect(option.id)}
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-brand-600"
            />
            <span className="text-base leading-relaxed text-ink">
              <span className="mr-1.5 font-bold text-navy">{option.id}.</span>{" "}
              {option.text}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
});
