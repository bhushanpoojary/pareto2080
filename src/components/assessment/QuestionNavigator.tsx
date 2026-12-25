"use client";

import type { PublicQuestion } from "@/domain/assessment/types";
import { cn } from "@/lib/cn";

interface QuestionNavigatorProps {
  questions: readonly PublicQuestion[];
  answers: Readonly<Record<string, string>>;
  currentIndex: number;
  onGoTo: (index: number) => void;
}

/** Grid of numbered buttons: jump to any question and see which ones are still unanswered. */
export function QuestionNavigator({ questions, answers, currentIndex, onGoTo }: QuestionNavigatorProps) {
  return (
    <nav aria-label="Question navigator">
      <ol className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
        {questions.map((question, index) => {
          const answered = answers[question.id] !== undefined;
          const current = index === currentIndex;
          return (
            <li key={question.id}>
              <button
                type="button"
                onClick={() => onGoTo(index)}
                aria-current={current ? "step" : undefined}
                aria-label={`Question ${question.number}, ${answered ? "answered" : "not answered"}${current ? ", current question" : ""}`}
                className={cn(
                  "flex h-10 w-full items-center justify-center rounded-lg border text-sm font-semibold transition-colors",
                  answered ? "border-brand-600 bg-brand-600 text-white" : "border-navy/20 bg-white text-navy hover:border-brand",
                  current && "ring-2 ring-navy ring-offset-2",
                )}
              >
                {question.number}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 flex items-center gap-4 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-3 rounded bg-brand-600" /> Answered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-3 rounded border border-navy/30 bg-white" /> Not answered
        </span>
      </p>
    </nav>
  );
}
