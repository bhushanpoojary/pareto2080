import "server-only";
import type { AttemptResult, AttemptState, CertificateSummary, PublicCertificate, ReviewItem, StartedAttempt } from "@/domain/assessment/api";
import { formatCertificateId, isValidCertificateId } from "@/domain/assessment/certificate-id";
import { normalizeLearnerName } from "@/domain/assessment/learner-name";
import { isOptionLetter, scoreAttempt } from "@/domain/assessment/scoring";
import { selectQuestions, type Rng } from "@/domain/assessment/selection";
import { OPTION_LETTERS, rulesOf, type AssessmentDefinition, type PublicQuestion } from "@/domain/assessment/types";
import { AssessmentError } from "./errors";
import type { AssessmentRepository, AttemptRecord, CertificateRecord } from "./records";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export interface DefinitionSource {
  bySlug(slug: string): AssessmentDefinition | undefined;
  byId(id: string): AssessmentDefinition | undefined;
}

export interface AssessmentServiceDeps {
  /** Lazy so that pages can be built without storage configured. */
  repository: () => AssessmentRepository;
  definitions: DefinitionSource;
  resolveSubjectTitle: (definition: AssessmentDefinition) => Promise<string | undefined>;
  now: () => Date;
  rng: Rng;
  randomBytes: (length: number) => Uint8Array;
  newId: () => string;
  issuerName: string;
  /** Network allowance added to the time limit before an attempt stops being eligible. */
  graceSeconds?: number;
}

/**
 * All assessment rules live here, on the server: question selection, the time limit, scoring,
 * certificate eligibility and certificate issuing. The browser only ever receives answer-free data
 * until an attempt has been submitted.
 */
export class AssessmentService {
  private readonly graceMs: number;

  constructor(private readonly deps: AssessmentServiceDeps) {
    this.graceMs = (deps.graceSeconds ?? 60) * 1000;
  }

  async startAttempt(slug: string): Promise<StartedAttempt> {
    const definition = this.deps.definitions.bySlug(slug);
    if (!definition || !(await this.deps.resolveSubjectTitle(definition))) {
      throw new AssessmentError("not_found", "Assessment not found.");
    }

    const startedAt = this.deps.now();
    const attempt: AttemptRecord = {
      id: this.deps.newId(),
      assessmentId: definition.id,
      definitionVersion: definition.version,
      startedAt: startedAt.toISOString(),
      expiresAt: new Date(startedAt.getTime() + definition.durationMinutes * 60_000).toISOString(),
      questions: selectQuestions(definition, this.deps.rng),
    };
    await this.deps.repository().createAttempt(attempt);
    return this.toStarted(definition, attempt);
  }

  async getAttempt(attemptId: string): Promise<AttemptState> {
    const { attempt, definition } = await this.load(attemptId);
    if (attempt.submission) {
      return { status: "submitted", ...(await this.toResult(definition, attempt)) };
    }
    return { status: "in-progress", ...this.toStarted(definition, attempt) };
  }

  /** Scores the attempt. Submitting an already-submitted attempt returns the stored result unchanged. */
  async submit(attemptId: string, rawAnswers: unknown): Promise<AttemptResult> {
    const { attempt, definition, etag } = await this.load(attemptId);
    if (attempt.submission) return this.toResult(definition, attempt);

    const answers = this.validateAnswers(attempt, rawAnswers);
    const now = this.deps.now();
    const score = scoreAttempt(definition, attempt.questions, answers);
    const updated: AttemptRecord = {
      ...attempt,
      submission: {
        submittedAt: now.toISOString(),
        answers,
        score: score.score,
        total: score.total,
        percent: score.percent,
        passed: score.passed,
        withinTime: now.getTime() <= Date.parse(attempt.expiresAt) + this.graceMs,
      },
    };

    if (!(await this.deps.repository().replaceAttempt(updated, etag))) {
      // A concurrent request submitted first; its result is the one that counts.
      const current = await this.deps.repository().getAttempt(attemptId);
      if (current?.value.submission) return this.toResult(definition, current.value);
      throw new AssessmentError("conflict", "The attempt changed while submitting. Please try again.");
    }
    return this.toResult(definition, updated);
  }

  /** Issues a free certificate for a passed, in-time attempt. At most one certificate per attempt. */
  async issueCertificate(attemptId: string, rawName: unknown): Promise<CertificateSummary> {
    const { attempt, definition, etag } = await this.load(attemptId);
    const submission = attempt.submission;

    if (!submission) throw new AssessmentError("not_eligible", "Submit the assessment before requesting a certificate.");
    if (!submission.passed || !submission.withinTime) {
      throw new AssessmentError(
        "not_eligible",
        submission.passed
          ? "This attempt was submitted after the time limit, so it is not eligible for a certificate. You can retake the assessment for free."
          : "A certificate is available once you reach the pass mark. You can retake the assessment for free.",
      );
    }

    const name = normalizeLearnerName(rawName);
    if (!name.ok) throw new AssessmentError("invalid_request", name.error);

    const repository = this.deps.repository();
    let certificateId = attempt.certificateId;

    if (!certificateId) {
      const claimed = formatCertificateId(definition.certificateCode, this.deps.randomBytes(12));
      if (await repository.replaceAttempt({ ...attempt, certificateId: claimed }, etag)) {
        certificateId = claimed;
      } else {
        // Another request claimed this attempt first: use its certificate.
        certificateId = (await repository.getAttempt(attemptId))?.value.certificateId;
        if (!certificateId) throw new AssessmentError("conflict", "The attempt changed while issuing. Please try again.");
      }
    }

    const existing = await repository.getCertificate(certificateId);
    if (existing) return summarise(existing);

    const subjectTitle = await this.deps.resolveSubjectTitle(definition);
    if (!subjectTitle) throw new AssessmentError("unavailable", "The assessment subject is no longer available.");

    const record: CertificateRecord = {
      id: certificateId,
      attemptId: attempt.id,
      assessmentId: definition.id,
      subjectTitle,
      learnerName: name.name,
      score: submission.score,
      total: submission.total,
      percent: submission.percent,
      passMarkPercent: definition.passMarkPercent,
      completedAt: submission.submittedAt,
      issuedAt: this.deps.now().toISOString(),
      issuerName: this.deps.issuerName,
      status: "valid",
    };
    if (!(await repository.createCertificate(record))) {
      const winner = await repository.getCertificate(certificateId);
      if (winner) return summarise(winner);
      throw new AssessmentError("conflict", "The certificate could not be created. Please try again.");
    }
    return summarise(record);
  }

  async getCertificate(certificateId: string): Promise<PublicCertificate> {
    if (!isValidCertificateId(certificateId)) throw new AssessmentError("not_found", "Certificate not found.");
    const record = await this.deps.repository().getCertificate(certificateId);
    if (!record) throw new AssessmentError("not_found", "Certificate not found.");
    return {
      id: record.id,
      learnerName: record.learnerName,
      subjectTitle: record.subjectTitle,
      score: record.score,
      total: record.total,
      percent: record.percent,
      passMarkPercent: record.passMarkPercent,
      completedAt: record.completedAt,
      issuedAt: record.issuedAt,
      issuerName: record.issuerName,
      status: record.status,
    };
  }

  // ---- helpers -------------------------------------------------------------------------------

  private async load(attemptId: string) {
    if (!UUID.test(attemptId)) throw new AssessmentError("not_found", "Attempt not found.");
    const found = await this.deps.repository().getAttempt(attemptId);
    if (!found) throw new AssessmentError("not_found", "Attempt not found.");

    const definition = this.deps.definitions.byId(found.value.assessmentId);
    if (!definition) throw new AssessmentError("not_found", "Assessment not found.");
    if (definition.version !== found.value.definitionVersion) {
      throw new AssessmentError("conflict", "The assessment was updated after this attempt began. Please start a new attempt.");
    }
    return { attempt: found.value, definition, etag: found.etag };
  }

  private validateAnswers(attempt: AttemptRecord, raw: unknown): Record<string, string> {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new AssessmentError("invalid_request", "Answers must be an object.");
    }
    const known = new Set(attempt.questions.map((q) => q.id));
    const answers: Record<string, string> = {};
    for (const [questionId, value] of Object.entries(raw)) {
      if (!known.has(questionId)) throw new AssessmentError("invalid_request", "Answers include an unknown question.");
      if (value === null || value === undefined) continue;
      if (!isOptionLetter(value)) throw new AssessmentError("invalid_request", "Answers include an invalid option.");
      answers[questionId] = value;
    }
    return answers;
  }

  private toStarted(definition: AssessmentDefinition, attempt: AttemptRecord): StartedAttempt {
    const byId = new Map(definition.questions.map((q) => [q.id, q]));
    const questions: PublicQuestion[] = attempt.questions.map((selected, index) => {
      const question = byId.get(selected.id)!;
      return {
        id: question.id,
        number: index + 1,
        prompt: question.prompt,
        options: selected.optionOrder.map((original, position) => ({ id: OPTION_LETTERS[position]!, text: question.options[original]! })),
      };
    });
    return {
      attemptId: attempt.id,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      serverNow: this.deps.now().toISOString(),
      rules: rulesOf(definition),
      questions,
    };
  }

  private async toResult(definition: AssessmentDefinition, attempt: AttemptRecord): Promise<AttemptResult> {
    const submission = attempt.submission!;
    const score = scoreAttempt(definition, attempt.questions, submission.answers);
    const byId = new Map(definition.questions.map((q) => [q.id, q]));
    const started = this.toStarted(definition, attempt);

    const review: ReviewItem[] = score.outcomes.map((outcome, index) => {
      const question = byId.get(outcome.questionId)!;
      const shown = started.questions[index]!;
      return {
        questionId: outcome.questionId,
        number: index + 1,
        prompt: shown.prompt,
        options: shown.options,
        selected: outcome.selected,
        correct: outcome.correct,
        isCorrect: outcome.isCorrect,
        explanation: question.explanation,
        ...(question.reference ? { reference: question.reference } : {}),
      };
    });

    const certificate = attempt.certificateId ? await this.deps.repository().getCertificate(attempt.certificateId) : undefined;
    return {
      attemptId: attempt.id,
      score: submission.score,
      total: submission.total,
      percent: submission.percent,
      passed: submission.passed,
      withinTime: submission.withinTime,
      eligibleForCertificate: submission.passed && submission.withinTime,
      rules: started.rules,
      submittedAt: submission.submittedAt,
      review,
      ...(certificate ? { certificate: summarise(certificate) } : {}),
    };
  }
}

function summarise(record: CertificateRecord): CertificateSummary {
  return {
    id: record.id,
    learnerName: record.learnerName,
    verifyPath: `/verify/${record.id}/`,
    pdfPath: `/api/certificates/${record.id}/pdf`,
  };
}
