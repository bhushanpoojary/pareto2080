import type { SelectedQuestion } from "@/domain/assessment/selection";

export interface SubmissionRecord {
  submittedAt: string;
  answers: Record<string, string>;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  /** False when the answers arrived after the time limit (plus grace); such attempts earn no certificate. */
  withinTime: boolean;
}

export interface AttemptRecord {
  id: string;
  assessmentId: string;
  definitionVersion: string;
  startedAt: string;
  expiresAt: string;
  /** Which questions were shown, in order, with the option order shown for each. */
  questions: SelectedQuestion[];
  submission?: SubmissionRecord;
  certificateId?: string;
}

export interface CertificateRecord {
  id: string;
  attemptId: string;
  assessmentId: string;
  subjectTitle: string;
  learnerName: string;
  score: number;
  total: number;
  percent: number;
  passMarkPercent: number;
  /** ISO timestamp the assessment was completed (submitted). */
  completedAt: string;
  issuedAt: string;
  issuerName: string;
  status: "valid" | "revoked";
}

export interface Versioned<T> {
  value: T;
  /** Opaque concurrency token; pass it back to `replaceAttempt`. */
  etag: string;
}

/** Persistence port. Implemented by Azure Table Storage (production) and in memory (tests / local dev). */
export interface AssessmentRepository {
  createAttempt(attempt: AttemptRecord): Promise<void>;
  getAttempt(id: string): Promise<Versioned<AttemptRecord> | undefined>;
  /** Optimistic update: returns false if the stored record changed since `etag` was read. */
  replaceAttempt(attempt: AttemptRecord, etag: string): Promise<boolean>;
  /** Creates the certificate unless one with this id already exists. Returns whether this call created it. */
  createCertificate(certificate: CertificateRecord): Promise<boolean>;
  getCertificate(id: string): Promise<CertificateRecord | undefined>;
}
