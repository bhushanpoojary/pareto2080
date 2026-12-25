import type { AssessmentDefinition } from "./types";

/** Returns an integer in [0, maxExclusive). Injectable so selection is testable; production uses crypto. */
export type Rng = (maxExclusive: number) => number;

export interface SelectedQuestion {
  id: string;
  /** Indexes into the question's authored `options`, in display order. */
  optionOrder: number[];
}

/** Fisher–Yates shuffle returning a new array. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Picks `questionCount` distinct questions at random, in random order, each with a random option order. */
export function selectQuestions(definition: AssessmentDefinition, rng: Rng): SelectedQuestion[] {
  return shuffle(definition.questions, rng)
    .slice(0, definition.questionCount)
    .map((q) => ({ id: q.id, optionOrder: shuffle(q.options.map((_, index) => index), rng) }));
}
