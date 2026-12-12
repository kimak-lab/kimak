// Shared Vite aliases that resolve every `@kimak/*` import (root and `/<component>` subpaths)
// to the package source, so tests, typecheck, and the docs dev server never need a build.
// Used by every package `vitest.config.ts` and by `apps/docs/astro.config.ts`.

import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(fileURLToPath(import.meta.url));

/** npm name suffix → package folder under `packages/`. */
const packageDirs = {
  spec: "spec",
  core: "core",
  "headless-react": "headless/react",
  "headless-vue": "headless/vue",
  "headless-svelte": "headless/svelte",
  "ui-react": "ui/react",
  "ui-vue": "ui/vue",
  "ui-svelte": "ui/svelte",
  "test-utils": "test-utils",
} as const;

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");

/** Vite `resolve.alias` entries mapping `@kimak/<pkg>` and `@kimak/<pkg>/<component>` to source. */
export const kimakSourceAliases: { find: RegExp; replacement: string }[] = [
  ...Object.entries(packageDirs).flatMap(([name, dir]) => {
    const src = path.join(repoRoot, "packages", dir, "src");
    return [
      { find: new RegExp(`^@kimak/${escape(name)}$`), replacement: path.join(src, "index.ts") },
      {
        find: new RegExp(`^@kimak/${escape(name)}/([^/]+)$`),
        replacement: path.join(src, "$1", "index.ts"),
      },
    ];
  }),
  // The plugin is the only `@kimak/tailwind` entry with code; `theme.css` resolves through
  // the package `exports`, which already point at source.
  {
    find: /^@kimak\/tailwind$/,
    replacement: path.join(repoRoot, "packages/tailwind/src/index.ts"),
  },
];

/**
 * Timeouts shared by every test project. The first test of a file pays for module
 * transforms and environment start-up (jsdom, a Tailwind compile), which can exceed
 * vitest's 5 s default when all packages run in parallel under turbo.
 */
export const kimakTestDefaults = {
  testTimeout: 20_000,
  hookTimeout: 20_000,
} as const;
