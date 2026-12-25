"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ClipboardCheck, Clock, Loader2 } from "lucide-react";
import type { StartedAttempt } from "@/domain/assessment/api";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { QuestionCard } from "./QuestionCard";
import { QuestionNavigator } from "./QuestionNavigator";
import { formatClock, timeAnnouncement, useCountdown } from "./use-countdown";

interface TakingViewProps {
  attempt: StartedAttempt;
  offsetMs: number;
  initialAnswers: Record<string, string>;
  initialIndex: number;
  submitting: boolean;
  error: string | null;
  onProgress: (answers: Record<string, string>, index: number) => void;
  onSubmit: (answers: Record<string, string>, auto: boolean) => void;
}

/** The in-progress experience: timer, progress, one question at a time, navigator and submit confirmation. */
export function TakingView({ attempt, offsetMs, initialAnswers, initialIndex, submitting, error, onProgress, onSubmit }: TakingViewProps) {
  const { questions, rules } = attempt;
  const [answers, setAnswers] = useState(initialAnswers);
  const [index, setIndex] = useState(Math.min(initialIndex, questions.length - 1));
  const [confirming, setConfirming] = useState(false);

  const answersRef = useRef(answers);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const confirmRef = useRef<HTMLHeadingElement>(null);
  const movedRef = useRef(false);

  const remaining = useCountdown(attempt.expiresAt, offsetMs, () => onSubmit(answersRef.current, true));
  const question = questions[index]!;
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const unanswered = questions.filter((q) => answers[q.id] === undefined);
  const lowTime = remaining <= 60;

  useEffect(() => {
    answersRef.current = answers;
    onProgress(answers, index);
    // onProgress is stable enough for persistence; run when the learner's state changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, index]);

  useEffect(() => {
    if (movedRef.current) headingRef.current?.focus();
  }, [index]);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  const goTo = (next: number) => {
    movedRef.current = true;
    setConfirming(false);
    setIndex(Math.max(0, Math.min(questions.length - 1, next)));
  };

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-5 border-b border-line bg-white/95 px-5 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-navy">
              Question {index + 1} of {questions.length}
              <span className="font-normal text-ink-muted"> · {answeredCount} answered</span>
            </p>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-label="Questions answered"
              aria-valuemin={0}
              aria-valuemax={questions.length}
              aria-valuenow={answeredCount}
              aria-valuetext={`${answeredCount} of ${questions.length} answered`}
            >
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
            </div>
          </div>
          <div
            role="timer"
            aria-label="Time remaining"
            aria-live="off"
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 font-mono text-lg font-bold tabular-nums",
              lowTime ? "bg-red-50 text-red-800" : "bg-surface text-navy",
            )}
          >
            <Clock aria-hidden className="h-5 w-5" />
            {formatClock(remaining)}
          </div>
        </div>
        <p role="status" className="sr-only">
          {timeAnnouncement(remaining)}
        </p>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <QuestionCard
            ref={headingRef}
            key={question.id}
            question={question}
            total={questions.length}
            selected={answers[question.id]}
            onSelect={(optionId) => setAnswers((prev) => ({ ...prev, [question.id]: optionId }))}
          />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Button variant="secondary" size="lg" onClick={() => goTo(index - 1)} disabled={index === 0}>
              <ArrowLeft aria-hidden className="h-5 w-5" />
              Previous
            </Button>
            {index < questions.length - 1 ? (
              <Button variant="primary" size="lg" onClick={() => goTo(index + 1)}>
                Next
                <ArrowRight aria-hidden className="h-5 w-5" />
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={() => setConfirming(true)} disabled={submitting}>
                <ClipboardCheck aria-hidden className="h-5 w-5" />
                Review and submit
              </Button>
            )}
          </div>

          <details className="mt-8 rounded-xl border border-line bg-white p-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-navy">All questions ({answeredCount} of {questions.length} answered)</summary>
            <div className="mt-4">
              <QuestionNavigator questions={questions} answers={answers} currentIndex={index} onGoTo={goTo} />
              <Button variant="secondary" className="mt-4 w-full" onClick={() => setConfirming(true)} disabled={submitting}>
                Submit assessment
              </Button>
            </div>
          </details>

          {error && (
            <p role="alert" className="mt-6 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900">
              {error}
            </p>
          )}

          {confirming && (
            <section aria-labelledby="confirm-heading" className="mt-8 rounded-2xl border border-navy/20 bg-surface p-5 sm:p-6">
              <h2 id="confirm-heading" ref={confirmRef} tabIndex={-1} className="text-xl font-bold focus:outline-none">
                Submit your answers?
              </h2>
              <p className="mt-2 text-ink-muted">
                You have answered {answeredCount} of {questions.length} questions.
                {unanswered.length > 0 && ` ${unanswered.length} unanswered ${unanswered.length === 1 ? "question counts" : "questions count"} as incorrect.`}
              </p>
              {unanswered.length > 0 && (
                <p className="mt-3 text-sm">
                  Unanswered:{" "}
                  {unanswered.map((q, i) => (
                    <span key={q.id}>
                      <button type="button" onClick={() => goTo(q.number - 1)} className="font-semibold text-brand-700 underline underline-offset-2">
                        {q.number}
                      </button>
                      {i < unanswered.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </p>
              )}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Button variant="primary" size="lg" disabled={submitting} onClick={() => onSubmit(answers, false)}>
                  {submitting ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <ClipboardCheck aria-hidden className="h-5 w-5" />}
                  {submitting ? "Submitting…" : "Submit now"}
                </Button>
                <Button variant="secondary" size="lg" disabled={submitting} onClick={() => setConfirming(false)}>
                  Keep working
                </Button>
              </div>
            </section>
          )}
        </div>

        <aside className="hidden lg:block" aria-label="Question overview">
          <div className="sticky top-44 rounded-2xl border border-line bg-white p-5 shadow-card">
            <h2 className="mb-4 text-sm font-bold text-navy">Questions</h2>
            <QuestionNavigator questions={questions} answers={answers} currentIndex={index} onGoTo={goTo} />
            <Button variant="secondary" className="mt-5 w-full" onClick={() => setConfirming(true)} disabled={submitting}>
              Submit assessment
            </Button>
            <p className="mt-3 text-xs text-ink-soft">
              Pass mark: {rules.requiredCorrect} of {rules.questionCount} correct ({rules.passMarkPercent}%).
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
