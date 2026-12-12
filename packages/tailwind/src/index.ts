import plugin from "tailwindcss/plugin";
import { prepareRecipeSheets } from "./recipe-sheets";
import { selectRecipes, type KimakTailwindOptions } from "./options";

export type { KimakTailwindOptions } from "./options";

// Tailwind does not export its `PluginWithOptions` type, so name it through `withOptions`.
type KimakTailwindPlugin = ReturnType<typeof plugin.withOptions<KimakTailwindOptions>>;

/**
 * The Kimak Tailwind plugin: styles Kimak components through their anatomy attributes
 * (`data-scope`, `data-slot`, `data-state`). Load `theme.css` next to it for the tokens.
 *
 * It emits every recipe by default. `include` and `exclude` take component names so an app
 * ships only the CSS of the components it uses. An unknown name fails the build with the list
 * of valid names.
 *
 * @example
 * ```css
 * @import "tailwindcss";
 * @import "@kimak/tailwind/theme.css";
 * @plugin "@kimak/tailwind" {
 *   include: button, popover;
 * }
 * ```
 */
const kimak: KimakTailwindPlugin = plugin.withOptions<KimakTailwindOptions>((options) => {
  // Resolved when Tailwind loads the plugin, so a bad option fails the build up front.
  const sheets = prepareRecipeSheets(selectRecipes(options).map((recipe) => recipe()));
  return ({ addBase }) => {
    // One call per recipe keeps each recipe's rules together and in its author's order.
    for (const sheet of sheets) addBase(sheet);
  };
});

export default kimak;
