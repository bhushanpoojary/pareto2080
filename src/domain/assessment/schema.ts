import { z } from "zod";
import type { AssessmentDefinition } from "./types";

const question = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,30}$/, "id must be lowercase letters, digits or hyphens"),
  prompt: z.string().trim().min(10),
  options: z.array(z.string().trim().min(1)).length(4),
  answer: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(20),
  reference: z.string().trim().min(1).optional(),
});

export const assessmentSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,30}$/),
    slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/),
    version: z.string().min(1),
    subject: z.object({ type: z.enum(["book", "path"]), ref: z.string().min(1) }),
    certificateCode: z.string().regex(/^[A-Z0-9]{2,10}$/),
    description: z.string().min(20),
    questionCount: z.number().int().min(1).max(100),
    durationMinutes: z.number().int().min(1).max(240),
    passMarkPercent: z.number().int().min(1).max(100),
    questions: z.array(question).min(1),
  })
  .superRefine((value, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });

    if (value.questions.length < value.questionCount) {
      fail(`needs at least ${value.questionCount} questions in the bank, found ${value.questions.length}`);
    }
    const ids = new Set<string>();
    const prompts = new Set<string>();
    for (const q of value.questions) {
      if (ids.has(q.id)) fail(`duplicate question id "${q.id}"`);
      ids.add(q.id);
      const normalisedPrompt = q.prompt.toLowerCase();
      if (prompts.has(normalisedPrompt)) fail(`duplicate question prompt for "${q.id}"`);
      prompts.add(normalisedPrompt);
      if (new Set(q.options.map((o) => o.toLowerCase())).size !== q.options.length) {
        fail(`question "${q.id}" has duplicate options`);
      }
    }
  });

/** Validates untrusted/authored JSON and returns a typed definition. Throws a readable error. */
export function parseAssessmentDefinition(input: unknown, source = "assessment"): AssessmentDefinition {
  const result = assessmentSchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ");
    throw new Error(`Invalid assessment definition (${source}): ${details}`);
  }
  return result.data;
}
