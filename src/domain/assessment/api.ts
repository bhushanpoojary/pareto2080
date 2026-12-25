import type { AssessmentRules, OptionLetter, PublicOption, PublicQuestion, SubjectType } from "./types";

/** Public, answer-free description of an assessment. Safe to render in pages and send to browsers. */
export interface SubjectInfo {
  type: SubjectType;
  title: string;
  /** Page of the book or learning path this assessment belongs to. */
  href: string;
}

export interface AssessmentInfo {
  id: string;
  slug: string;
  description: string;
  subject: SubjectInfo;
  rules: AssessmentRules;
}

/** JSON shapes exchanged between the browser and the server. None of them contain answers before submission. */

export interface StartedAttempt {
  attemptId: string;
  startedAt: string;
  expiresAt: string;
  /** Server clock at response time, so the browser can correct for clock skew. */
  serverNow: string;
  rules: AssessmentRules;
  questions: PublicQuestion[];
}

export interface ReviewItem {
  questionId: string;
  number: number;
  prompt: string;
  options: PublicOption[];
  selected: OptionLetter | null;
  correct: OptionLetter;
  isCorrect: boolean;
  explanation: string;
  reference?: string;
}

export interface CertificateSummary {
  id: string;
  learnerName: string;
  verifyPath: string;
  pdfPath: string;
}

export interface AttemptResult {
  attemptId: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  /** False if answers arrived after the time limit. */
  withinTime: boolean;
  eligibleForCertificate: boolean;
  rules: AssessmentRules;
  submittedAt: string;
  review: ReviewItem[];
  certificate?: CertificateSummary;
}

export type AttemptState =
  | ({ status: "in-progress" } & StartedAttempt)
  | ({ status: "submitted" } & AttemptResult);

/** What the public verification page and certificate PDF show. */
export interface PublicCertificate {
  id: string;
  learnerName: string;
  subjectTitle: string;
  score: number;
  total: number;
  percent: number;
  passMarkPercent: number;
  completedAt: string;
  issuedAt: string;
  issuerName: string;
  status: "valid" | "revoked";
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}
