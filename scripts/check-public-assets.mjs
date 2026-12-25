// Premium books and companion files must never be served from public/. Deliberate free files are allowed in
// exactly two places: public/samples/<name>-sample.pdf (excerpts) and public/downloads/<name>-free.pdf (whole free books).
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const publicDir = fileURLToPath(new URL("../public", import.meta.url));
const blockedExtensions = new Set([".zip", ".docx", ".doc", ".epub", ".mobi", ".7z", ".rar", ".tar", ".gz", ".sh"]);
const allowedPdfs = [
  { dir: "samples", suffix: "-sample.pdf" },
  { dir: "downloads", suffix: "-free.pdf" },
];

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
  } else if (ext === ".pdf" && !allowedPdfs.some((a) => lower.startsWith(`${a.dir}/`) && lower.endsWith(a.suffix))) {
    problems.push(
      `${rel}: PDFs are only allowed as deliberate free files: public/samples/<name>-sample.pdf or public/downloads/<name>-free.pdf.`,
    );
  }
}

if (problems.length > 0) {
  console.error("\nPublic asset check failed:\n" + problems.map((p) => ` - ${p}`).join("\n") + "\n");
  process.exit(1);
}
console.log("Public asset check passed: no premium files in public/.");
