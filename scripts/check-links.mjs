// Verifies every internal link and asset reference in the static export (`out/`) resolves to a file,
// and that in-page #fragment links point to an existing id.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = fileURLToPath(new URL("../out", import.meta.url));
if (!existsSync(outDir)) {
  console.error("out/ not found. Run `npm run build` first.");
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const full = join(dir, n);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const htmlFiles = walk(outDir).filter((f) => f.endsWith(".html"));

function resolveTarget(pathname) {
  const clean = decodeURIComponent(pathname.split("?")[0]);
  const candidates = [join(outDir, clean)];
  if (clean.endsWith("/")) candidates.unshift(join(outDir, clean, "index.html"));
  else candidates.push(join(outDir, clean, "index.html"), join(outDir, clean + ".html"));
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
}

const broken = [];
let checked = 0;
const attr = /(?:href|src)="([^"]+)"/g;

for (const file of htmlFiles) {
  if (file.endsWith("404.html") || file.includes(`${join(outDir, "_next")}`)) continue;
  const html = readFileSync(file, "utf8");
  const page = "/" + file.slice(outDir.length + 1).replace(/\\/g, "/").replace(/index\.html$/, "");

  for (const [, raw] of html.matchAll(attr)) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(raw)) continue;
    const [pathPart, hash] = raw.split("#");
    checked++;

    if (pathPart === "" && hash) {
      if (!html.includes(`id="${hash}"`)) broken.push(`${page} -> #${hash} (missing id)`);
      continue;
    }
    if (!pathPart.startsWith("/")) continue;
    const target = resolveTarget(pathPart);
    if (!target) {
      broken.push(`${page} -> ${raw}`);
      continue;
    }
    if (hash && target.endsWith(".html") && !readFileSync(target, "utf8").includes(`id="${hash}"`)) {
      broken.push(`${page} -> ${raw} (missing id)`);
    }
  }
}

if (broken.length > 0) {
  console.error(`\nBroken internal links (${broken.length}):\n` + [...new Set(broken)].map((b) => ` - ${b}`).join("\n") + "\n");
  process.exit(1);
}
console.log(`Link check passed: ${checked} internal references across ${htmlFiles.length} pages.`);
