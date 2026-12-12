// Helpers for recipe unit tests. They read a recipe's CssInJs object directly, so a recipe test
// runs in milliseconds instead of compiling the plugin with Tailwind.

import type { CssInJs } from "../types";

function isBlock(value: CssInJs[string] | undefined): value is CssInJs {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Returns every rule selector of `css`, including the ones nested in grouping at-rules
 * (`@media`, `@supports`). At-rule keys and keyframe steps (`from`, `to`, `50%`) are not
 * selectors and are left out.
 */
export function collectSelectors(css: CssInJs): string[] {
  const selectors: string[] = [];
  for (const [key, value] of Object.entries(css)) {
    if (key.startsWith("@keyframes")) continue;
    if (key.startsWith("@")) {
      if (isBlock(value)) selectors.push(...collectSelectors(value));
      continue;
    }
    if (isBlock(value)) selectors.push(key);
  }
  return selectors;
}

/** Returns the names of every `@keyframes` rule in `css`, at any depth. */
export function collectKeyframes(css: CssInJs): string[] {
  const names: string[] = [];
  for (const [key, value] of Object.entries(css)) {
    if (key.startsWith("@keyframes ")) names.push(key.slice("@keyframes ".length));
    else if (key.startsWith("@") && isBlock(value)) names.push(...collectKeyframes(value));
  }
  return names;
}

/**
 * Returns the declarations of the rule whose selector is exactly `selector`, inside the
 * at-rule `atRule` when given (for example `"@media (prefers-reduced-motion: no-preference)"`),
 * or `undefined` when there is none.
 */
export function findRule(css: CssInJs, selector: string, atRule?: string): CssInJs | undefined {
  const scope = atRule === undefined ? css : css[atRule];
  if (!isBlock(scope)) return undefined;
  const rule = scope[selector];
  return isBlock(rule) ? rule : undefined;
}

/**
 * Returns the selectors of `css` that select anything outside the component `name`: every
 * comma-separated branch of a selector must contain `[data-scope="<name>"]`. A recipe test
 * expects the result to be empty, which keeps the recipe from styling another component or a
 * bare tag.
 */
export function unscopedSelectors(css: CssInJs, name: string): string[] {
  const scope = `[data-scope="${name}"]`;
  return collectSelectors(css).filter((selector) =>
    splitSelectorList(selector).some((branch) => !branch.includes(scope)),
  );
}

/** Splits a selector list on its top-level commas, leaving `:is(a, b)` and `:has(a, b)` whole. */
function splitSelectorList(selector: string): string[] {
  const branches: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (char === "(") depth++;
    else if (char === ")") depth--;
    else if (char === "," && depth === 0) {
      branches.push(selector.slice(start, index));
      start = index + 1;
    }
  }
  branches.push(selector.slice(start));
  return branches;
}
