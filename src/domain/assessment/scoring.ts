import { OPTION_LETTERS, rulesOf, type AssessmentDefinition, type OptionLetter } from "./types";
import type { SelectedQuestion } from "./selection";

export interface QuestionOutcome {
  questionId: string;
  selected: OptionLetter | null;
  correct: OptionLetter;
  isCorrect: boolean;
}

export interface ScoreResult {
  score: number;
  total: number;
  /** One decimal place, e.g. 92 or 87.5. */
  percent: number;
  passed: boolean;
  outcomes: QuestionOutcome[];
}

export function isOptionLetter(value: unknown): value is OptionLetter {
  return typeof value === "string" && (OPTION_LETTERS as readonly string[]).includes(value);
}

/**
 * Scores an attempt. `answers` maps question id → the option letter the learner saw and chose.
 * Unanswered questions count as incorrect. Passing uses integer arithmetic (no rounding surprises).
 */
export function scoreAttempt(
  definition: AssessmentDefinition,
  selected: readonly SelectedQuestion[],
  answers: Readonly<Record<string, string>>,
): ScoreResult {
  const byId = new Map(definition.questions.map((q) => [q.id, q]));
  const outcomes: QuestionOutcome[] = selected.map((item) => {
    const question = byId.get(item.id);
    if (!question) throw new Error(`Question "${item.id}" is missing from assessment "${definition.id}"`);
    const correctPosition = item.optionOrder.indexOf(question.answer);
    const correct = OPTION_LETTERS[correctPosition]!;
    const given = answers[item.id];
    const selectedLetter = isOptionLetter(given) ? given : null;
    return { questionId: item.id, selected: selectedLetter, correct, isCorrect: selectedLetter === correct };
  });

  const score = outcomes.filter((o) => o.isCorrect).length;
  const total = outcomes.length;
  const { requiredCorrect } = rulesOf({ ...definition, questionCount: total });
  return {
    score,
    total,
    percent: total === 0 ? 0 : Math.round((score / total) * 1000) / 10,
    passed: score >= requiredCorrect,
    outcomes,
  };
}
