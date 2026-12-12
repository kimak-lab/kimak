#!/usr/bin/env node
// Fails when a relative import or export in a published package's `src` has no explicit
// extension. The packages are emitted file-per-module (tsc / svelte-package), and Node's ESM
// resolver does not guess extensions or directory indexes, so `./button` must be
// `./button/index.js` and `./merge-props` must be `./merge-props.js`.
//
// Usage: node scripts/check-relative-imports.mjs   (runs as part of `pnpm lint`)

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const packages = [
  "packages/spec",
  "packages/core",
  "packages/headless/react",
  "packages/headless/vue",
  "packages/headless/svelte",
  "packages/ui/react",
  "packages/ui/vue",
  "packages/ui/svelte",
];

const ALLOWED_EXTENSIONS = [".js", ".svelte", ".css", ".json"];
const SOURCE_FILE = /\.(?:ts|tsx|svelte)$/;
// `from "…"`, side-effect `import "…"`, dynamic `import("…")`, and `vi.mock("…")`.
const SPECIFIER = /(?:\bfrom|\bimport|\bvi\.mock)\s*\(?\s*(["'])(\.{1,2}\/[^"']*)\1/g;

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return sourceFiles(file);
    return SOURCE_FILE.test(name) ? [file] : [];
  });
}

const problems = [];
for (const pkg of packages) {
  for (const file of sourceFiles(path.join(repoRoot, pkg, "src"))) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(SPECIFIER)) {
      const specifier = match[2];
      if (ALLOWED_EXTENSIONS.some((ext) => specifier.endsWith(ext))) continue;
      const line = text.slice(0, match.index).split("\n").length;
      problems.push(`${path.relative(repoRoot, file)}:${line}  "${specifier}"`);
    }
  }
}

if (problems.length > 0) {
  console.error(
    `Relative specifiers need an explicit extension (${ALLOWED_EXTENSIONS.join(", ")}).\n` +
      `Use "./file.js" for .ts/.tsx modules and "./dir/index.js" for folders:\n` +
      problems.map((problem) => `  ${problem}`).join("\n"),
  );
  process.exit(1);
}
