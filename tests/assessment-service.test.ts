import { describe, expect, it } from "vitest";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { PDFDocument } from "pdf-lib";
import { AssessmentService } from "@/server/assessment/service";
import { InMemoryAssessmentRepository } from "@/server/assessment/memory-repository";
import { AssessmentError } from "@/server/assessment/errors";
import { renderCertificatePdf } from "@/server/certificate/pdf";
import { parseAssessmentDefinition } from "@/domain/assessment/schema";
import { listAssessmentDefinitions } from "@content/assessments";
import type { AttemptResult, StartedAttempt } from "@/domain/assessment/api";

const linux = listAssessmentDefinitions().find((d) => d.id === "linux")!;

function setup(options: { definition?: typeof linux } = {}) {
  const definition = options.definition ?? linux;
  const clock = { now: new Date("2026-12-25T10:00:00Z") };
  const repository = new InMemoryAssessmentRepository();
  const service = new AssessmentService({
    repository: () => repository,
    definitions: { bySlug: (s) => (s === definition.slug ? definition : undefined), byId: (id) => (id === definition.id ? definition : undefined) },
    resolveSubjectTitle: async () => "Linux: The Essential 20%",
    now: () => clock.now,
    rng: (max) => randomInt(max),
    randomBytes: (n) => randomBytes(n),
    newId: () => randomUUID(),
    issuerName: "Bhushan Poojary",
  });
  return { service, clock, repository, definition };
}

/** Answer correctly for `correct` questions using the stored authoring data (test-only knowledge). */
function answers(definition: typeof linux, started: StartedAttempt, correct: number): Record<string, string> {
  const result: Record<string, string> = {};
  started.questions.forEach((q, index) => {
    const authored = definition.questions.find((d) => d.id === q.id)!;
    const right = q.options.find((o) => o.text === authored.options[authored.answer])!;
    const wrong = q.options.find((o) => o.id !== right.id)!;
    result[q.id] = index < correct ? right.id : wrong.id;
  });
  return result;
}

describe("starting an attempt", () => {
  it("returns 25 questions with four options each and never any answer or explanation", async () => {
    const { service } = setup();
    const started = await service.startAttempt("linux");

    expect(started.questions).toHaveLength(25);
    expect(started.rules).toEqual({ questionCount: 25, durationMinutes: 30, passMarkPercent: 80, requiredCorrect: 20 });
    for (const q of started.questions) expect(q.options.map((o) => o.id)).toEqual(["A", "B", "C", "D"]);
    expect(Date.parse(started.expiresAt) - Date.parse(started.startedAt)).toBe(30 * 60_000);

    const keys = new Set<string>();
    const collect = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(collect);
      else if (value && typeof value === "object") {
        for (const [k, v] of Object.entries(value)) {
          keys.add(k.toLowerCase());
          collect(v);
        }
      }
    };
    collect(started);
    for (const forbidden of ["explanation", "correct", "answer", "reference", "isCorrect".toLowerCase()]) {
      expect(keys.has(forbidden)).toBe(false);
    }
    const serialised = JSON.stringify(started).toLowerCase();
    for (const d of linux.questions) expect(serialised).not.toContain(d.explanation.toLowerCase().slice(0, 40));
  });

  it("does not leak answers when an attempt is resumed", async () => {
    const { service } = setup();
    const started = await service.startAttempt("linux");
    const state = await service.getAttempt(started.attemptId);
    expect(state.status).toBe("in-progress");
    expect(JSON.stringify(state).toLowerCase()).not.toContain("explanation");
  });

  it("varies questions and option order between attempts", async () => {
    const { service } = setup();
    const a = await service.startAttempt("linux");
    const b = await service.startAttempt("linux");
    expect(a.attemptId).not.toBe(b.attemptId);
    expect(a.questions.map((q) => q.id).join()).not.toBe(b.questions.map((q) => q.id).join());
  });

  it("rejects unknown assessments", async () => {
    await expect(setup().service.startAttempt("nope")).rejects.toMatchObject({ code: "not_found" });
  });
});

describe("submitting", () => {
  it("passes with 20 correct, fails with 19, scored on the server", async () => {
    const { service, definition } = setup();
    const pass = await service.startAttempt("linux");
    const passResult = await service.submit(pass.attemptId, answers(definition, pass, 20));
    expect(passResult).toMatchObject({ score: 20, total: 25, percent: 80, passed: true, eligibleForCertificate: true });

    const fail = await service.startAttempt("linux");
    const failResult = await service.submit(fail.attemptId, answers(definition, fail, 19));
    expect(failResult).toMatchObject({ score: 19, passed: false, eligibleForCertificate: false });
  });

  it("returns every question with the correct answer and explanation only after submission", async () => {
    const { service, definition } = setup();
    const started = await service.startAttempt("linux");
    const result = await service.submit(started.attemptId, answers(definition, started, 10));
    expect(result.review).toHaveLength(25);
    expect(result.review.filter((r) => !r.isCorrect)).toHaveLength(15);
    for (const item of result.review) {
      expect(item.explanation.length).toBeGreaterThan(20);
      expect(["A", "B", "C", "D"]).toContain(item.correct);
    }
  });

  it("is idempotent: a second submission cannot change the stored result", async () => {
    const { service, definition } = setup();
    const started = await service.startAttempt("linux");
    const first = await service.submit(started.attemptId, answers(definition, started, 5));
    const second = await service.submit(started.attemptId, answers(definition, started, 25));
    expect(second.score).toBe(first.score);
    expect(second.passed).toBe(false);
  });

  it("rejects answers for questions that were not asked or options that do not exist", async () => {
    const { service } = setup();
    const started = await service.startAttempt("linux");
    await expect(service.submit(started.attemptId, { "not-a-question": "A" })).rejects.toMatchObject({ code: "invalid_request" });
    await expect(service.submit(started.attemptId, { [started.questions[0]!.id]: "E" })).rejects.toMatchObject({ code: "invalid_request" });
    await expect(service.submit(started.attemptId, "nope")).rejects.toBeInstanceOf(AssessmentError);
  });

  it("scores a late submission but marks it ineligible for a certificate", async () => {
    const { service, clock, definition } = setup();
    const started = await service.startAttempt("linux");
    clock.now = new Date(clock.now.getTime() + 31 * 60_000 + 61_000);
    const result = await service.submit(started.attemptId, answers(definition, started, 25));
    expect(result).toMatchObject({ score: 25, passed: true, withinTime: false, eligibleForCertificate: false });
    await expect(service.issueCertificate(started.attemptId, "Ada Lovelace")).rejects.toMatchObject({ code: "not_eligible" });
  });

  it("accepts a submission just inside the grace period", async () => {
    const { service, clock, definition } = setup();
    const started = await service.startAttempt("linux");
    clock.now = new Date(clock.now.getTime() + 30 * 60_000 + 30_000);
    const result = await service.submit(started.attemptId, answers(definition, started, 25));
    expect(result.withinTime).toBe(true);
  });

  it("returns not_found for malformed or unknown attempt ids", async () => {
    const { service } = setup();
    await expect(service.submit("../../x", {})).rejects.toMatchObject({ code: "not_found" });
    await expect(service.getAttempt(randomUUID())).rejects.toMatchObject({ code: "not_found" });
  });
});

describe("certificates", () => {
  async function passedAttempt() {
    const ctx = setup();
    const started = await ctx.service.startAttempt("linux");
    const result = await ctx.service.submit(started.attemptId, answers(ctx.definition, started, 23));
    return { ...ctx, started, result };
  }

  it("is issued only after a pass, with a unique id, and verifies publicly", async () => {
    const { service, started } = await passedAttempt();
    const summary = await service.issueCertificate(started.attemptId, "  Ada   Lovelace ");
    expect(summary.id).toMatch(/^P2080-LINUX-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/);
    expect(summary.verifyPath).toBe(`/verify/${summary.id}/`);

    const verified = await service.getCertificate(summary.id);
    expect(verified).toMatchObject({
      learnerName: "Ada Lovelace",
      subjectTitle: "Linux: The Essential 20%",
      score: 23,
      total: 25,
      percent: 92,
      passMarkPercent: 80,
      issuerName: "Bhushan Poojary",
      status: "valid",
    });
    expect(verified).not.toHaveProperty("attemptId");
  });

  it("refuses failed attempts and unsubmitted attempts", async () => {
    const { service, definition } = setup();
    const failed = await service.startAttempt("linux");
    await service.submit(failed.attemptId, answers(definition, failed, 19));
    await expect(service.issueCertificate(failed.attemptId, "Ada Lovelace")).rejects.toMatchObject({ code: "not_eligible" });

    const open = await service.startAttempt("linux");
    await expect(service.issueCertificate(open.attemptId, "Ada Lovelace")).rejects.toMatchObject({ code: "not_eligible" });
  });

  it("issues at most one certificate per attempt, even for concurrent requests", async () => {
    const { service, started } = await passedAttempt();
    const [a, b, c] = await Promise.all([
      service.issueCertificate(started.attemptId, "Ada Lovelace"),
      service.issueCertificate(started.attemptId, "Grace Hopper"),
      service.issueCertificate(started.attemptId, "Alan Turing"),
    ]);
    expect(new Set([a.id, b.id, c.id]).size).toBe(1);
    expect((await service.getCertificate(a.id)).learnerName).toBe(a.learnerName);
  });

  it("surfaces the certificate on the stored result and validates the name", async () => {
    const { service, started } = await passedAttempt();
    await expect(service.issueCertificate(started.attemptId, "<b>x</b>")).rejects.toMatchObject({ code: "invalid_request" });
    const summary = await service.issueCertificate(started.attemptId, "Ada Lovelace");
    const state = await service.getAttempt(started.attemptId);
    expect(state.status).toBe("submitted");
    expect((state as { certificate?: { id: string } }).certificate?.id).toBe(summary.id);
  });

  it("does not reveal certificates for malformed or unknown ids", async () => {
    const { service } = setup();
    await expect(service.getCertificate("P2080-LINUX-AAAA-BBBB-CCCC")).rejects.toMatchObject({ code: "not_found" });
    await expect(service.getCertificate("anything")).rejects.toMatchObject({ code: "not_found" });
  });

  it("renders a one-page A4 landscape PDF", async () => {
    const { service, started } = await passedAttempt();
    const summary = await service.issueCertificate(started.attemptId, "Ada Lovelace");
    const certificate = await service.getCertificate(summary.id);
    const bytes = await renderCertificatePdf(certificate, `https://pareto2080.com/verify/${summary.id}/`);

    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(1);
    const { width, height } = doc.getPage(0).getSize();
    expect(width).toBeGreaterThan(height);
  });
});

describe("definition versioning", () => {
  it("refuses to score an attempt created for an older version of the questions", async () => {
    const ctx = setup();
    const started = await ctx.service.startAttempt("linux");
    const updated = parseAssessmentDefinition({ ...linux, version: "next" });
    const newer = new AssessmentService({
      repository: () => ctx.repository,
      definitions: { bySlug: () => updated, byId: () => updated },
      resolveSubjectTitle: async () => "Linux",
      now: () => ctx.clock.now,
      rng: (max) => randomInt(max),
      randomBytes: (n) => randomBytes(n),
      newId: () => randomUUID(),
      issuerName: "Bhushan Poojary",
    });
    await expect(newer.submit(started.attemptId, {})).rejects.toMatchObject({ code: "conflict" });
  });
});

// Keep a reference so the helper types are exercised even if tests are filtered.
export type _Result = AttemptResult;
