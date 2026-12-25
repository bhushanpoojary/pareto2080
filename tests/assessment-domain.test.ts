import { describe, expect, it } from "vitest";
import { parseAssessmentDefinition } from "@/domain/assessment/schema";
import { selectQuestions, shuffle, type Rng } from "@/domain/assessment/selection";
import { scoreAttempt } from "@/domain/assessment/scoring";
import { formatCertificateId, isValidCertificateId } from "@/domain/assessment/certificate-id";
import { normalizeLearnerName } from "@/domain/assessment/learner-name";
import { listAssessmentDefinitions } from "@content/assessments";
import { OPTION_LETTERS, rulesOf } from "@/domain/assessment/types";

/** Small deterministic generator so shuffles are reproducible in tests. */
function seeded(seed: number): Rng {
  let state = seed;
  return (max) => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return Math.floor((state / 4294967296) * max);
  };
}

const bank = (count: number) => ({
  id: "demo",
  slug: "demo",
  version: "1",
  subject: { type: "book", ref: "demo-book" },
  certificateCode: "DEMO",
  description: "A demonstration assessment used by unit tests only.",
  questionCount: 5,
  durationMinutes: 30,
  passMarkPercent: 80,
  questions: Array.from({ length: count }, (_, i) => ({
    id: `q${i + 1}`,
    prompt: `Question number ${i + 1}?`,
    options: ["First", "Second", "Third", "Fourth"],
    answer: i % 4,
    explanation: "Because this is the documented behaviour of the example.",
  })),
});

describe("assessment content", () => {
  it("every registered assessment is valid and satisfies the product rules", () => {
    const definitions = listAssessmentDefinitions();
    expect(definitions.length).toBeGreaterThan(0);
    for (const d of definitions) {
      expect(d.questions.length).toBeGreaterThanOrEqual(d.questionCount);
      for (const q of d.questions) {
        expect(q.options).toHaveLength(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(4);
      }
    }
  });

  it("the Linux assessment is 25 questions, 30 minutes and an 80% pass mark (20 correct)", () => {
    const linux = listAssessmentDefinitions().find((d) => d.id === "linux")!;
    expect(rulesOf(linux)).toEqual({ questionCount: 25, durationMinutes: 30, passMarkPercent: 80, requiredCorrect: 20 });
  });

  it("authored correct answers are spread over positions, not clustered", () => {
    const linux = listAssessmentDefinitions().find((d) => d.id === "linux")!;
    const counts = [0, 0, 0, 0];
    for (const q of linux.questions) counts[q.answer]! += 1;
    expect(Math.max(...counts) / linux.questions.length).toBeLessThanOrEqual(0.4);
  });

  it("rejects malformed definitions", () => {
    const good = bank(6);
    expect(() => parseAssessmentDefinition(good)).not.toThrow();
    expect(() => parseAssessmentDefinition({ ...good, questions: good.questions.slice(0, 3) })).toThrow(/at least 5 questions/);
    const threeOptions = structuredClone(good);
    threeOptions.questions[0]!.options = ["a", "b", "c"];
    expect(() => parseAssessmentDefinition(threeOptions)).toThrow();
    const badAnswer = structuredClone(good);
    badAnswer.questions[0]!.answer = 4;
    expect(() => parseAssessmentDefinition(badAnswer)).toThrow();
    const duplicateId = structuredClone(good);
    duplicateId.questions[1]!.id = "q1";
    expect(() => parseAssessmentDefinition(duplicateId)).toThrow(/duplicate question id/);
  });
});

describe("question selection", () => {
  const definition = parseAssessmentDefinition(bank(12));

  it("selects the configured number of distinct questions", () => {
    const selected = selectQuestions(definition, seeded(1));
    expect(selected).toHaveLength(5);
    expect(new Set(selected.map((s) => s.id)).size).toBe(5);
  });

  it("gives every question a full permutation of its four options", () => {
    for (const s of selectQuestions(definition, seeded(2))) {
      expect([...s.optionOrder].sort()).toEqual([0, 1, 2, 3]);
    }
  });

  it("randomises question order and option order", () => {
    const orders = new Set<string>();
    const optionOrders = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) {
      const selected = selectQuestions(definition, seeded(seed));
      orders.add(selected.map((s) => s.id).join(","));
      optionOrders.add(selected[0]!.optionOrder.join(""));
    }
    expect(orders.size).toBeGreaterThan(10);
    expect(optionOrders.size).toBeGreaterThan(5);
  });

  it("shuffle keeps all elements", () => {
    expect(shuffle([1, 2, 3, 4, 5], seeded(9)).sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("scoring", () => {
  const definition = parseAssessmentDefinition({ ...bank(25), questionCount: 25 });
  const selected = selectQuestions(definition, seeded(3));
  const answersWithCorrect = (correct: number) => {
    const result = scoreAttempt(definition, selected, {});
    const answers: Record<string, string> = {};
    result.outcomes.forEach((o, i) => {
      answers[o.questionId] = i < correct ? o.correct : OPTION_LETTERS.find((l) => l !== o.correct)!;
    });
    return answers;
  };

  it("passes at exactly 20 of 25 (80%) and fails at 19", () => {
    expect(scoreAttempt(definition, selected, answersWithCorrect(20))).toMatchObject({ score: 20, percent: 80, passed: true });
    expect(scoreAttempt(definition, selected, answersWithCorrect(19))).toMatchObject({ score: 19, percent: 76, passed: false });
    expect(scoreAttempt(definition, selected, answersWithCorrect(25))).toMatchObject({ score: 25, percent: 100, passed: true });
  });

  it("treats unanswered and invalid answers as incorrect", () => {
    expect(scoreAttempt(definition, selected, {}).score).toBe(0);
    expect(scoreAttempt(definition, selected, { [selected[0]!.id]: "Z" }).score).toBe(0);
  });

  it("scores by the option the learner actually saw, whatever the display order", () => {
    const first = selected[0]!;
    const question = definition.questions.find((q) => q.id === first.id)!;
    const letter = OPTION_LETTERS[first.optionOrder.indexOf(question.answer)]!;
    expect(scoreAttempt(definition, selected, { [first.id]: letter }).score).toBe(1);
  });
});

describe("certificate ids and learner names", () => {
  it("formats unguessable ids that pass validation", () => {
    const id = formatCertificateId("LINUX", Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]));
    expect(id).toMatch(/^P2080-LINUX-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/);
    expect(isValidCertificateId(id)).toBe(true);
    expect(isValidCertificateId("P2080-LINUX-ILOU-1234-5678")).toBe(false);
    expect(isValidCertificateId("../etc/passwd")).toBe(false);
  });

  it("accepts ordinary names and normalises whitespace", () => {
    expect(normalizeLearnerName("  José   O'Neil-Smith ")).toEqual({ ok: true, name: "José O'Neil-Smith" });
  });

  it("rejects empty, long, markup and non-Latin names", () => {
    for (const bad of ["", "A", "<script>alert(1)</script>", "x".repeat(81), "李小龍", 42, null]) {
      expect(normalizeLearnerName(bad).ok).toBe(false);
    }
  });
});
