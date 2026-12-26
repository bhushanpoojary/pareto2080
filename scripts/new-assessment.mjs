// Scaffolds a new assessment question bank.
//   node scripts/new-assessment.mjs <slug> <book-slug|technology-id> <CODE> [--path]
// Example: node scripts/new-assessment.mjs docker docker-the-essential-20 DOCKER
// The file is NOT registered automatically: fill in the questions, then add it to content/assessments/index.ts.
import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const isPath = process.argv.includes("--path");
const [slug, ref, code] = args;

if (!slug || !ref || !code || !/^[a-z0-9][a-z0-9-]{0,60}$/.test(slug) || !/^[A-Z0-9]{2,10}$/.test(code)) {
  console.error("Usage: node scripts/new-assessment.mjs <slug> <book-slug|technology-id> <CODE (2-10 A-Z0-9)> [--path]");
  process.exit(2);
}

const target = join(fileURLToPath(new URL("../content/assessments", import.meta.url)), `${slug}.json`);
if (existsSync(target)) {
  console.error(`${target} already exists.`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const bank = {
  id: slug,
  slug,
  version: `${today}.1`,
  subject: { type: isPath ? "path" : "book", ref },
  certificateCode: code,
  description: "TODO: one or two sentences describing what this assessment checks (20+ characters).",
  questionCount: 25,
  durationMinutes: 30,
  passMarkPercent: 80,
  questions: [
    {
      id: `${slug}-example`,
      prompt: "TODO: write a question that the book teaches.",
      options: ["TODO option A", "TODO option B", "TODO option C", "TODO option D"],
      answer: 0,
      explanation: "TODO: explain why the answer is right and the others are wrong (20+ characters).",
      reference: "Chapter 1",
    },
  ],
};

writeFileSync(target, JSON.stringify(bank, null, 2) + "\n");
console.log(`Created ${target}\n`);
console.log("Next steps:");
console.log(`  1. Write at least 25 questions (50+ recommended); check them with scripts/check-assessment-coverage.py`);
console.log(`  2. In content/assessments/index.ts add:`);
console.log(`       import ${slug.replace(/-/g, "_")} from "./${slug}.json";`);
console.log(`       ...and add ["${slug}.json", ${slug.replace(/-/g, "_")}] to \`sources\``);
console.log(`  3. npm test && npm run verify`);
