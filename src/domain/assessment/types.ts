export type SubjectType = "book" | "path";

/** What an assessment is about: a book (by slug) or a learning path (by technology id). */
export interface AssessmentSubject {
  type: SubjectType;
  ref: string;
}

export interface QuestionDefinition {
  id: string;
  prompt: string;
  /** Exactly four options, in authoring order. Display order is randomised per attempt. */
  options: readonly string[];
  /** Index into `options` of the single correct answer. Never sent to the browser before submission. */
  answer: number;
  explanation: string;
  /** Optional pointer back to the book, e.g. "Chapter 5". */
  reference?: string;
}

export interface AssessmentDefinition {
  id: string;
  /** URL segment: /assessments/<slug>/ */
  slug: string;
  /** Bump when questions change so older attempts are scored against what they were shown. */
  version: string;
  subject: AssessmentSubject;
  /** Short code used in certificate ids, e.g. LINUX → P2080-LINUX-XXXX-XXXX-XXXX. */
  certificateCode: string;
  description: string;
  questionCount: number;
  durationMinutes: number;
  passMarkPercent: number;
  questions: readonly QuestionDefinition[];
}

export const OPTION_LETTERS = ["A", "B", "C", "D"] as const;
export type OptionLetter = (typeof OPTION_LETTERS)[number];

/** Public (answer-free) view of one option / question / assessment. */
export interface PublicOption {
  id: OptionLetter;
  text: string;
}

export interface PublicQuestion {
  id: string;
  number: number;
  prompt: string;
  options: PublicOption[];
}

export interface AssessmentRules {
  questionCount: number;
  durationMinutes: number;
  passMarkPercent: number;
  /** Smallest number of correct answers that passes. */
  requiredCorrect: number;
}

export function rulesOf(definition: Pick<AssessmentDefinition, "questionCount" | "durationMinutes" | "passMarkPercent">): AssessmentRules {
  return {
    questionCount: definition.questionCount,
    durationMinutes: definition.durationMinutes,
    passMarkPercent: definition.passMarkPercent,
    requiredCorrect: Math.ceil((definition.questionCount * definition.passMarkPercent) / 100),
  };
}
