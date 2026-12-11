/** @type {import("prettier").Config} */
export default {
  // The codebase already uses Prettier's defaults (double quotes, semicolons, trailing commas,
  // 2 spaces); only the line width is widened so long anatomy and prop types stay readable.
  printWidth: 100,
  plugins: ["prettier-plugin-svelte", "prettier-plugin-astro"],
  overrides: [
    // Both plugins recommend pinning the parser explicitly so resolution does not depend on how
    // the package manager hoists the plugin.
    { files: "*.svelte", options: { parser: "svelte" } },
    { files: "*.astro", options: { parser: "astro" } },
  ],
};
