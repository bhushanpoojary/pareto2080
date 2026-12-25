// Fails the build if anything that looks like a premium book or companion file is placed in
// `public/`, because everything in `public/` is downloadable by anyone after a static export.
// Deliberate free samples must live in `public/samples/` and be named `*-sample.pdf`.
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const publicDir = fileURLToPath(new URL("../public", import.meta.url));
const blockedExtensions = new Set([".zip", ".docx", ".doc", ".epub", ".mobi", ".7z", ".rar", ".tar", ".gz", ".sh"]);
const sampleDir = "samples";

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const problems = [];
for (const file of walk(publicDir)) {
  const rel = relative(publicDir, file).split(sep).join("/");
  const lower = rel.toLowerCase();
  const ext = lower.slice(lower.lastIndexOf("."));

  if (blockedExtensions.has(ext)) {
    problems.push(`${rel}: ${ext} files must not be publicly served (premium/companion content).`);
  } else if (ext === ".pdf" && !(lower.startsWith(`${sampleDir}/`) && lower.endsWith("-sample.pdf"))) {
    problems.push(`${rel}: PDFs are only allowed as deliberate free samples at public/${sampleDir}/<name>-sample.pdf.`);
  }
}

if (problems.length > 0) {
  console.error("\nPublic asset check failed:\n" + problems.map((p) => ` - ${p}`).join("\n") + "\n");
  process.exit(1);
}
console.log("Public asset check passed: no premium files in public/.");
