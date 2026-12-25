"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, Check, Flag, RotateCcw } from "lucide-react";
import type { BookSummary, Technology } from "@/domain/types";
import { PrerequisiteGraph, buildLearningPlan } from "@/domain/prerequisites";
import { useStoredSet } from "@/lib/use-stored-set";
import { cn } from "@/lib/cn";
import { AvailabilityBadge } from "@/components/books/AvailabilityBadge";

export const KNOWN_STORAGE_KEY = "pareto2080:known-technologies";

interface PathPlannerProps {
  targetId: string;
  technologies: readonly Technology[];
  books: readonly BookSummary[];
  headingLevel?: 2 | 3;
}

/**
 * Shows the prerequisite path to a technology in learning order. Learners tick what they
 * already understand; the rest becomes their recommended route. Choices stay in the browser.
 */
export function PathPlanner({ targetId, technologies, books, headingLevel = 2 }: PathPlannerProps) {
  const graph = useMemo(() => PrerequisiteGraph.from(technologies), [technologies]);
  const { values: known, toggle, clear } = useStoredSet(KNOWN_STORAGE_KEY);
  const plan = useMemo(() => buildLearningPlan(graph, [targetId], known), [graph, targetId, known]);

  const target = graph.get(targetId);
  const bookByTech = useMemo(() => new Map(books.map((b) => [b.technologyId, b])), [books]);
  const prerequisiteSteps = plan.steps.filter((s) => s.status !== "target" && s.technology.id !== targetId);
  const knownCount = prerequisiteSteps.filter((s) => s.status === "known").length;
  const total = prerequisiteSteps.length;
  const next = plan.recommended[0];
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const hasKnownOnPath = knownCount > 0;

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading className="text-2xl font-bold">Your path to {target.name}</Heading>
          <p className="mt-1.5 text-ink-muted" aria-live="polite">
            {total === 0
              ? `${target.name} has no prerequisites in the catalogue. It is a starting point.`
              : knownCount === total
                ? `You have marked every prerequisite as understood.`
                : `${total - knownCount} of ${total} prerequisite${total === 1 ? "" : "s"} still recommended.`}
          </p>
        </div>
        {hasKnownOnPath && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            <RotateCcw aria-hidden className="h-4 w-4" /> Reset
          </button>
        )}
      </div>

      {total > 0 && (
        <div
          className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label="Prerequisites already understood"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={knownCount}
        >
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(knownCount / total) * 100}%` }} />
        </div>
      )}

      {total > 0 && (
        <div className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-sm text-navy">
          {next ? (
            <>
              <span className="font-semibold">Start with {next.name}.</span> {next.summary}
            </>
          ) : (
            <span className="font-semibold">You are ready for {target.name}.</span>
          )}
        </div>
      )}

      <ol className="mt-8">
        {plan.steps.map((step, index) => {
          const { technology, status } = step;
          const isTarget = technology.id === targetId;
          const book = bookByTech.get(technology.id);
          const isLast = index === plan.steps.length - 1;
          const checkboxId = `known-${technology.id}`;

          return (
            <li key={technology.id} className="relative flex gap-4 pb-8 last:pb-0">
              {!isLast && <span aria-hidden className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-line" />}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4 ring-white",
                  status === "known" && "bg-emerald-600 text-white",
                  status === "recommended" && "bg-brand-600 text-white",
                  status === "target" && "bg-navy text-white",
                )}
              >
                {status === "known" ? <Check className="h-5 w-5" /> : isTarget ? <Flag className="h-4 w-4" /> : step.position}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="text-lg font-bold">
                    <span className="sr-only">Step {step.position}: </span>
                    {technology.name}
                  </h3>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-semibold",
                      status === "known" && "bg-emerald-50 text-emerald-800",
                      status === "recommended" && "bg-brand-50 text-brand-700",
                      status === "target" && "bg-navy text-white",
                    )}
                  >
                    {status === "known" ? "Already understood" : status === "recommended" ? "Recommended" : "Your goal"}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{technology.summary}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {!isTarget && (
                    <label htmlFor={checkboxId} className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        className="h-4 w-4 cursor-pointer rounded border-slate-400 accent-brand-600"
                        checked={status === "known"}
                        onChange={() => toggle(technology.id)}
                      />
                      I already understand {technology.name}
                    </label>
                  )}
                  {book && (
                    <Link
                      href={`/books/${book.slug}/`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
                    >
                      {book.title} — {book.subtitle}
                      <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {book && <AvailabilityBadge status={book.status} />}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-8 border-t border-line pt-4 text-xs text-ink-soft">
        Your selections are saved only in this browser. Marking a technology as understood does not mark its prerequisites.
      </p>
    </div>
  );
}
