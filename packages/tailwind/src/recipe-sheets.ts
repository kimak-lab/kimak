import type { CssInJs } from "./types";

/**
 * Prepares the output of several recipes for `addBase`: one sheet per recipe, in registry order.
 *
 * Each recipe keeps its own sheet so the cascade follows the order its author wrote. A recipe's
 * `@media` block stays after that recipe's base rules, which matters whenever a rule inside the
 * block has the same specificity as the base rule (a breakpoint that changes a font size).
 * Merging the equal at-rules of all recipes into one block would move a later recipe's rules
 * ahead of its own base rules.
 *
 * Recipes are written in isolation, so two of them may carry the same shared keyframes
 * (`@keyframes kimak-spin`). Identical keyframes are kept in the first sheet that has them;
 * different bodies under one name throw. The same top-level selector in two recipes throws,
 * because every recipe owns its own `data-scope`.
 *
 * The inputs are not mutated.
 */
export function prepareRecipeSheets(sheets: readonly CssInJs[]): CssInJs[] {
  const keyframes = new Map<string, string>();
  const selectors = new Set<string>();

  return sheets.map((sheet) => {
    const prepared: CssInJs = {};
    for (const [key, value] of Object.entries(sheet)) {
      if (key.startsWith("@keyframes")) {
        const body = JSON.stringify(value);
        const known = keyframes.get(key);
        if (known === body) continue;
        if (known !== undefined) {
          throw new Error(
            `[kimak] Two recipes define "${key}" differently. Shared keyframes belong in motion.ts.`,
          );
        }
        keyframes.set(key, body);
      } else if (!key.startsWith("@")) {
        if (selectors.has(key)) {
          throw new Error(
            `[kimak] Two recipes both style "${key}". Each recipe may only select its own data-scope.`,
          );
        }
        selectors.add(key);
      }
      prepared[key] = value;
    }
    return prepared;
  });
}
