import type { AssessmentRepository, AttemptRecord, CertificateRecord, Versioned } from "./records";

/** In-memory store for unit tests and local development. Data is lost on restart: never used in production. */
export class InMemoryAssessmentRepository implements AssessmentRepository {
  private readonly attempts = new Map<string, { value: AttemptRecord; version: number }>();
  private readonly certificates = new Map<string, CertificateRecord>();

  async createAttempt(attempt: AttemptRecord): Promise<void> {
    if (this.attempts.has(attempt.id)) throw new Error("Attempt already exists");
    this.attempts.set(attempt.id, { value: structuredClone(attempt), version: 1 });
  }

  async getAttempt(id: string): Promise<Versioned<AttemptRecord> | undefined> {
    const entry = this.attempts.get(id);
    return entry ? { value: structuredClone(entry.value), etag: String(entry.version) } : undefined;
  }

  async replaceAttempt(attempt: AttemptRecord, etag: string): Promise<boolean> {
    const entry = this.attempts.get(attempt.id);
    if (!entry || String(entry.version) !== etag) return false;
    this.attempts.set(attempt.id, { value: structuredClone(attempt), version: entry.version + 1 });
    return true;
  }

  async createCertificate(certificate: CertificateRecord): Promise<boolean> {
    if (this.certificates.has(certificate.id)) return false;
    this.certificates.set(certificate.id, structuredClone(certificate));
    return true;
  }

  async getCertificate(id: string): Promise<CertificateRecord | undefined> {
    const found = this.certificates.get(id);
    return found ? structuredClone(found) : undefined;
  }
}
