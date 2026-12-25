import { TableClient, type TableEntityResult } from "@azure/data-tables";
import type { AssessmentRepository, AttemptRecord, CertificateRecord, SubmissionRecord, Versioned } from "./records";
import type { SelectedQuestion } from "@/domain/assessment/selection";

const ATTEMPTS_TABLE = "pareto2080attempts";
const CERTIFICATES_TABLE = "pareto2080certificates";

interface AttemptEntity {
  partitionKey: string;
  rowKey: string;
  assessmentId: string;
  definitionVersion: string;
  startedAt: string;
  expiresAt: string;
  questionsJson: string;
  submissionJson?: string;
  certificateId?: string;
}

interface CertificateEntity {
  partitionKey: string;
  rowKey: string;
  attemptId: string;
  assessmentId: string;
  subjectTitle: string;
  learnerName: string;
  score: number;
  total: number;
  percent: number;
  passMarkPercent: number;
  completedAt: string;
  issuedAt: string;
  issuerName: string;
  status: string;
}

// Attempt ids are random UUIDs: the first two hex characters spread rows over 256 partitions.
const attemptPartition = (id: string) => id.slice(0, 2);
// Certificate ids are P2080-<CODE>-XXXX-XXXX-XXXX: one partition per assessment code.
const certificatePartition = (id: string) => id.split("-")[1] ?? "unknown";

function statusOf(error: unknown): number | undefined {
  return typeof error === "object" && error !== null && "statusCode" in error
    ? (error as { statusCode?: number }).statusCode
    : undefined;
}

/**
 * Azure Table Storage implementation. Concurrency uses the service's ETags, so two simultaneous
 * submissions or certificate requests for the same attempt cannot both win.
 */
export class AzureTableAssessmentRepository implements AssessmentRepository {
  private readonly attempts: TableClient;
  private readonly certificates: TableClient;
  private ready?: Promise<void>;

  constructor(connectionString: string) {
    const options = { allowInsecureConnection: connectionString.includes("UseDevelopmentStorage=true") };
    this.attempts = TableClient.fromConnectionString(connectionString, ATTEMPTS_TABLE, options);
    this.certificates = TableClient.fromConnectionString(connectionString, CERTIFICATES_TABLE, options);
  }

  private ensureTables(): Promise<void> {
    this.ready ??= Promise.all([this.attempts.createTable(), this.certificates.createTable()]).then(() => undefined);
    // Do not cache a failure: the next request should retry.
    this.ready.catch(() => {
      this.ready = undefined;
    });
    return this.ready;
  }

  async createAttempt(attempt: AttemptRecord): Promise<void> {
    await this.ensureTables();
    await this.attempts.createEntity(toAttemptEntity(attempt));
  }

  async getAttempt(id: string): Promise<Versioned<AttemptRecord> | undefined> {
    await this.ensureTables();
    try {
      const entity = await this.attempts.getEntity<AttemptEntity>(attemptPartition(id), id);
      return { value: fromAttemptEntity(entity), etag: entity.etag };
    } catch (error) {
      if (statusOf(error) === 404) return undefined;
      throw error;
    }
  }

  async replaceAttempt(attempt: AttemptRecord, etag: string): Promise<boolean> {
    await this.ensureTables();
    try {
      await this.attempts.updateEntity(toAttemptEntity(attempt), "Replace", { etag });
      return true;
    } catch (error) {
      if (statusOf(error) === 412) return false;
      throw error;
    }
  }

  async createCertificate(certificate: CertificateRecord): Promise<boolean> {
    await this.ensureTables();
    try {
      await this.certificates.createEntity<CertificateEntity>({
        partitionKey: certificatePartition(certificate.id),
        rowKey: certificate.id,
        attemptId: certificate.attemptId,
        assessmentId: certificate.assessmentId,
        subjectTitle: certificate.subjectTitle,
        learnerName: certificate.learnerName,
        score: certificate.score,
        total: certificate.total,
        percent: certificate.percent,
        passMarkPercent: certificate.passMarkPercent,
        completedAt: certificate.completedAt,
        issuedAt: certificate.issuedAt,
        issuerName: certificate.issuerName,
        status: certificate.status,
      });
      return true;
    } catch (error) {
      // 409: a record with this id already exists (a concurrent or earlier request created it).
      if (statusOf(error) === 409) return false;
      throw error;
    }
  }

  async getCertificate(id: string): Promise<CertificateRecord | undefined> {
    await this.ensureTables();
    try {
      const e = await this.certificates.getEntity<CertificateEntity>(certificatePartition(id), id);
      return {
        id: e.rowKey as string,
        attemptId: e.attemptId,
        assessmentId: e.assessmentId,
        subjectTitle: e.subjectTitle,
        learnerName: e.learnerName,
        score: e.score,
        total: e.total,
        percent: e.percent,
        passMarkPercent: e.passMarkPercent,
        completedAt: e.completedAt,
        issuedAt: e.issuedAt,
        issuerName: e.issuerName,
        status: e.status === "revoked" ? "revoked" : "valid",
      };
    } catch (error) {
      if (statusOf(error) === 404) return undefined;
      throw error;
    }
  }
}

function toAttemptEntity(a: AttemptRecord): AttemptEntity {
  return {
    partitionKey: attemptPartition(a.id),
    rowKey: a.id,
    assessmentId: a.assessmentId,
    definitionVersion: a.definitionVersion,
    startedAt: a.startedAt,
    expiresAt: a.expiresAt,
    questionsJson: JSON.stringify(a.questions),
    ...(a.submission ? { submissionJson: JSON.stringify(a.submission) } : {}),
    ...(a.certificateId ? { certificateId: a.certificateId } : {}),
  };
}

function fromAttemptEntity(e: TableEntityResult<AttemptEntity>): AttemptRecord {
  return {
    id: e.rowKey as string,
    assessmentId: e.assessmentId,
    definitionVersion: e.definitionVersion,
    startedAt: e.startedAt,
    expiresAt: e.expiresAt,
    questions: JSON.parse(e.questionsJson) as SelectedQuestion[],
    ...(e.submissionJson ? { submission: JSON.parse(e.submissionJson) as SubmissionRecord } : {}),
    ...(e.certificateId ? { certificateId: e.certificateId } : {}),
  };
}
