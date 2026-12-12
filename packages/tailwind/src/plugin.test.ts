// The one test that compiles the plugin with Tailwind. Per-recipe assertions live in
// `recipes/<name>.recipe.test.ts`; this file only checks what needs a real compile: the
// registry reaches the CSS, the tokens resolve, and the `@plugin` options work.

import { compile } from "@tailwindcss/node";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { recipeNames } from "./options";
import { recipes } from "./recipes/index";
import { unscopedSelectors } from "./testing/recipe-css";
import { tokens } from "./theme";

const here = path.dirname(fileURLToPath(import.meta.url));
const pluginPath = path.resolve(here, "index.ts");
const themeCssPath = path.resolve(here, "theme.css");

/** Compiles the plugin, with `options` as the body of its `@plugin` block. */
async function compileCss(options?: string): Promise<string> {
  const pluginRule =
    options === undefined
      ? `@plugin ${JSON.stringify(pluginPath)};`
      : `@plugin ${JSON.stringify(pluginPath)} { ${options} }`;
  const { build } = await compile(
    `
      @import "tailwindcss";
      @import ${JSON.stringify(themeCssPath)};
      ${pluginRule}
    `,
    { base: here, onDependency() {} },
  );
  return build(["bg-primary"]);
}

/** The components whose scope appears in `css`. */
function emittedComponents(css: string): string[] {
  return recipeNames.filter((name) => css.includes(`[data-scope="${name}"]`));
}

function count(css: string, needle: string): number {
  return css.split(needle).length - 1;
}

// Every test that compiles pays for a full Tailwind build, which is slow while all packages run
// their tests in parallel, so the whole file gets a generous timeout.
describe("@kimak/tailwind", { timeout: 120_000 }, () => {
  let css = "";

  // The first compile pays for loading Tailwind and the plugin through jiti, which is slow
  // while every package runs its tests in parallel.
  beforeAll(async () => {
    css = await compileCss();
  }, 120_000);

  it.each(recipeNames)("registers a %s recipe that only selects its own scope", (name) => {
    expect(unscopedSelectors(recipes[name](), name)).toEqual([]);
  });

  it("emits every registered recipe by default", () => {
    expect(emittedComponents(css)).toEqual(recipeNames);
  });

  it("resolves the theme tokens", () => {
    const themeCss = readFileSync(themeCssPath, "utf8");
    const variables = Object.values(tokens).map((reference) => {
      const variable = /^var\((--[\w-]+)\)$/.exec(reference)?.[1];
      expect(variable, reference).toBeDefined();
      return variable ?? "";
    });

    // Every token points at a variable `theme.css` defines.
    for (const variable of variables) expect(themeCss, variable).toContain(`${variable}:`);
    // Tailwind emits a `@theme` variable only when some CSS references it, so check the ones
    // the compiled recipes use.
    const used = variables.filter((variable) => css.includes(`var(${variable})`));
    expect(used).toEqual(expect.arrayContaining(["--primary", "--radius-md", "--popover"]));
    for (const variable of used) expect(css, variable).toContain(`${variable}:`);
    expect(css).toMatch(/\.bg-primary \{\s*background-color: var\(--primary\)/);
  });

  it("emits shared keyframes once", () => {
    expect(count(css, "@keyframes kimak-spin ")).toBe(1);
  });

  it("emits only the recipes listed in `include`", async () => {
    const included = await compileCss("include: popover, button;");
    expect(emittedComponents(included)).toEqual(["button", "popover"]);
  });

  it("keeps the shared keyframes of a recipe included alone", async () => {
    const included = await compileCss("include: spinner;");
    expect(emittedComponents(included)).toEqual(["spinner"]);
    expect(count(included, "@keyframes kimak-spin ")).toBe(1);
  });

  it("leaves out the recipes listed in `exclude`", async () => {
    const excluded = await compileCss("exclude: popover, spinner;");
    expect(emittedComponents(excluded)).toEqual(
      recipeNames.filter((name) => name !== "popover" && name !== "spinner"),
    );
  });

  it("applies `exclude` after `include`", async () => {
    const both = await compileCss("include: button, popover; exclude: popover;");
    expect(emittedComponents(both)).toEqual(["button"]);
  });

  it("fails on an unknown component and lists the valid names", async () => {
    await expect(compileCss("include: button, buton;")).rejects.toThrow(
      `Unknown component "buton" in the @kimak/tailwind \`include\` option. Valid names: ${recipeNames.join(", ")}.`,
    );
  });
});
