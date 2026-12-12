import { recipes, type RecipeName } from "./recipes/index";
import type { Recipe } from "./types";

/**
 * Options of the Kimak Tailwind plugin, passed as declarations in the `@plugin` block.
 * Tailwind turns a comma-separated value into a list and a single value into a string, so both
 * shapes are accepted.
 *
 * @example
 * ```css
 * @plugin "@kimak/tailwind" {
 *   include: button, button-group, popover;
 * }
 * ```
 */
export interface KimakTailwindOptions {
  /**
   * Component names to emit. When set, only these recipes are emitted.
   *
   * @default every component
   */
  include?: string | readonly string[] | undefined;
  /**
   * Component names to leave out. Applied after `include`.
   *
   * @default none
   */
  exclude?: string | readonly string[] | undefined;
}

/** Every component name the plugin has a recipe for, in emission order. */
export const recipeNames = Object.keys(recipes) as RecipeName[];

function isRecipeName(name: string): name is RecipeName {
  return Object.hasOwn(recipes, name);
}

/** Normalizes one option to a list of known names, or throws on anything else. */
function readNames(option: "include" | "exclude", value: unknown): RecipeName[] | undefined {
  if (value === undefined || value === null) return undefined;
  const list: unknown[] = Array.isArray(value) ? value : [value];

  return list.map((name) => {
    if (typeof name === "string" && isRecipeName(name)) return name;
    throw new Error(
      `[kimak] Unknown component ${JSON.stringify(name)} in the @kimak/tailwind \`${option}\` option. ` +
        `Valid names: ${recipeNames.join(", ")}.`,
    );
  });
}

/**
 * Returns the recipes to emit for `options`: all of them by default, only `include` when it is
 * set, minus `exclude`. The result keeps the registry order, so the CSS order does not depend
 * on how the app lists the names.
 *
 * @throws When a name is not a registered component; the message lists the valid names.
 */
export function selectRecipes(options: KimakTailwindOptions = {}): Recipe[] {
  const included = readNames("include", options.include);
  const excluded = new Set(readNames("exclude", options.exclude));

  return recipeNames
    .filter((name) => (included ? included.includes(name) : true) && !excluded.has(name))
    .map((name) => recipes[name]);
}
