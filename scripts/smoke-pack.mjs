#!/usr/bin/env node
// Smoke test for the packages as npm would install them. It packs every publishable package
// with `pnpm pack`, installs the tarballs plus their peers into a throwaway project outside
// the repo, and checks what a consumer would hit first: missing `exports` targets, test code
// in the tarball, ESM resolution in Node, `"use client"` placement, and the Tailwind plugin.
//
// It builds nothing. Run `pnpm build` first, then:
//   pnpm smoke

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** `node` marks packages whose every export Node can import without a bundler. */
const packages = [
  { name: "@kimak/spec", dir: "packages/spec", node: true },
  { name: "@kimak/core", dir: "packages/core", node: true },
  { name: "@kimak/tailwind", dir: "packages/tailwind", node: false },
  { name: "@kimak/headless-react", dir: "packages/headless/react", node: true, react: true },
  { name: "@kimak/headless-vue", dir: "packages/headless/vue", node: true },
  { name: "@kimak/headless-svelte", dir: "packages/headless/svelte", node: false },
  { name: "@kimak/ui-react", dir: "packages/ui/react", node: true, react: true },
  { name: "@kimak/ui-vue", dir: "packages/ui/vue", node: true },
  { name: "@kimak/ui-svelte", dir: "packages/ui/svelte", node: false },
];

const PEERS = ["react", "react-dom", "vue", "svelte", "tailwindcss", "@tailwindcss/node"];
// Anything that only exists to test the package must stay out of the tarball.
const TEST_ONLY_FILE = /(?:\.test\.|__fixtures__\/|\/fixtures\/|^package\/(?:src|dist)\/setup\.)/;

class SmokeError extends Error {}
const fail = (message) => {
  throw new SmokeError(message);
};

// Variables pnpm sets for `pnpm smoke` itself would otherwise leak into the nested installs.
const childEnv = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !/^(?:npm_|PNPM_SCRIPT_SRC_DIR)/i.test(key)),
);

function run(command, args, cwd) {
  try {
    return execFileSync(command, args, { cwd, env: childEnv, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    fail(`\`${command} ${args.join(" ")}\` failed in ${cwd}:\n${error.stderr || error.message}`);
  }
}

/** Peer versions come from the workspace catalog, so the smoke test uses what the repo tests. */
function catalogVersions() {
  const yaml = readFileSync(path.join(repoRoot, "pnpm-workspace.yaml"), "utf8");
  const catalog = yaml.split(/^catalog:\s*$/m)[1] ?? "";
  return Object.fromEntries(
    PEERS.map((peer) => {
      const escaped = peer.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
      const match = catalog.match(new RegExp(`^\\s+"?${escaped}"?:\\s*(\\S+)`, "m"));
      if (!match) fail(`No catalog version for peer ${peer} in pnpm-workspace.yaml.`);
      return [peer, match[1]];
    }),
  );
}

function exportTargets(value) {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(exportTargets);
  return [];
}

function startsWithUseClient(file) {
  return /^["']use client["'];?/.test(readFileSync(file, "utf8"));
}

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(entry.parentPath, entry.name);
    return entry.isDirectory() ? filesUnder(file) : [file];
  });
}

function main(tempDir) {
  for (const pkg of packages) {
    if (!existsSync(path.join(repoRoot, pkg.dir, "dist"))) {
      fail(`${pkg.name} has no dist folder. Run \`pnpm build\` first.`);
    }
  }

  // 1. Pack, and check that no test code ships.
  const tarballDir = path.join(tempDir, "tarballs");
  mkdirSync(tarballDir);
  const tarballs = {};
  for (const pkg of packages) {
    const before = new Set(readdirSync(tarballDir));
    run("pnpm", ["pack", "--pack-destination", tarballDir], path.join(repoRoot, pkg.dir));
    const created = readdirSync(tarballDir).filter((file) => !before.has(file));
    if (created.length !== 1) fail(`\`pnpm pack\` for ${pkg.name} did not create one tarball.`);
    const tarball = path.join(tarballDir, created[0]);
    tarballs[pkg.name] = tarball;

    const leaked = run("tar", ["-tzf", tarball], tempDir)
      .split("\n")
      .filter((entry) => TEST_ONLY_FILE.test(entry));
    if (leaked.length > 0) {
      fail(`${pkg.name} tarball contains test-only files:\n  ${leaked.join("\n  ")}`);
    }
  }
  console.log(`smoke: packed ${packages.length} packages, no test files in any tarball.`);

  // 2. Install the tarballs into a project outside the workspace. The overrides make the
  //    packages' own `@kimak/*` dependencies resolve to the tarballs, not the registry.
  const project = path.join(tempDir, "project");
  mkdirSync(project);
  const tarballSpecs = Object.fromEntries(
    Object.entries(tarballs).map(([name, file]) => [name, `file:${file}`]),
  );
  writeFileSync(
    path.join(project, "package.json"),
    JSON.stringify(
      {
        name: "kimak-smoke",
        private: true,
        type: "module",
        dependencies: { ...tarballSpecs, ...catalogVersions() },
      },
      null,
      2,
    ),
  );
  writeFileSync(
    path.join(project, "pnpm-workspace.yaml"),
    `overrides:\n${Object.entries(tarballSpecs)
      .map(([name, spec]) => `  "${name}": "${spec}"`)
      .join("\n")}\n`,
  );
  run("pnpm", ["install", "--prefer-offline", "--ignore-scripts", "--no-frozen-lockfile"], project);
  console.log("smoke: installed tarballs and peers.");

  // 3. Every `exports` target exists, and the React directives sit only where they belong.
  const specifiers = [];
  for (const pkg of packages) {
    const installed = path.join(project, "node_modules", pkg.name);
    const manifest = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    for (const [subpath, value] of Object.entries(manifest.exports ?? {})) {
      for (const target of exportTargets(value)) {
        if (!existsSync(path.join(installed, target))) {
          fail(
            `${pkg.name} exports["${subpath}"] points at ${target}, which is not in the package.`,
          );
        }
      }
      if (pkg.node) specifiers.push(path.posix.join(pkg.name, subpath));
    }

    if (pkg.react) {
      const dist = path.join(installed, "dist");
      if (startsWithUseClient(path.join(dist, "index.js"))) {
        fail(
          `${pkg.name}/dist/index.js starts with "use client"; Server Components could not import pure helpers.`,
        );
      }
      // The directive must survive the build exactly where the source has it: component and
      // hook modules keep it, index barrels and pure helpers (`*-attrs`) stay without it.
      for (const file of filesUnder(dist).filter((f) => f.endsWith(".js"))) {
        const relative = path.relative(dist, file);
        const sourceBase = path.join(repoRoot, pkg.dir, "src", relative.replace(/\.js$/, ""));
        const source = [`${sourceBase}.ts`, `${sourceBase}.tsx`].find((f) => existsSync(f));
        if (!source) fail(`${pkg.name}/dist/${relative} has no source file in ${pkg.dir}/src.`);
        const expected = startsWithUseClient(source);
        if (startsWithUseClient(file) !== expected) {
          fail(
            `${pkg.name}/dist/${relative} ${expected ? "lost" : "gained"} the "use client" directive.`,
          );
        }
      }
    }
  }
  console.log('smoke: every exports target exists; "use client" only on component modules.');

  // 4. Node resolves and evaluates every entry point (catches extensionless specifiers).
  const importCheck = `
    const specifiers = ${JSON.stringify(specifiers)};
    for (const specifier of specifiers) {
      try {
        await import(specifier);
      } catch (error) {
        console.error(\`import("\${specifier}") failed: \${error.message}\`);
        process.exit(1);
      }
    }
  `;
  writeFileSync(path.join(project, "import-check.mjs"), importCheck);
  run(process.execPath, ["import-check.mjs"], project);
  console.log(`smoke: Node imported ${specifiers.length} entry points.`);

  // 5. The Tailwind plugin compiles from the installed package (dist, not source).
  const tailwindCheck = `
    import { compile } from "@tailwindcss/node";
    import { buttonAnatomy } from "@kimak/spec";
    const input = '@import "tailwindcss"; @import "@kimak/tailwind/theme.css"; @plugin "@kimak/tailwind";';
    const { build } = await compile(input, { base: process.cwd(), onDependency() {} });
    const css = build([]);
    if (!css.includes(buttonAnatomy.root.selector)) {
      console.error(\`compiled CSS has no \${buttonAnatomy.root.selector} rule\`);
      process.exit(1);
    }
  `;
  writeFileSync(path.join(project, "tailwind-check.mjs"), tailwindCheck);
  run(process.execPath, ["tailwind-check.mjs"], project);
  console.log("smoke: @kimak/tailwind compiles with the button root selector.");
}

const tempDir = mkdtempSync(path.join(os.tmpdir(), "kimak-smoke-"));
let exitCode = 0;
try {
  main(tempDir);
  console.log("smoke: all checks passed.");
} catch (error) {
  console.error(`smoke: FAILED\n${error instanceof SmokeError ? error.message : error.stack}`);
  exitCode = 1;
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
process.exit(exitCode);
