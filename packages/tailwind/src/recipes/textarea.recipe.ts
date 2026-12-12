// Styles Textarea: the Input chrome and states on a multi-line control that grows with its
// content (`field-sizing: content`) from a 4rem minimum. Browsers without `field-sizing` keep
// the native `rows` height and the resize handle.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { textareaAnatomy } from "../../../spec/src/textarea/textarea.anatomy";
import type { CssInJs } from "../types";
import { textControlLook, textControlStates } from "./input.recipe";

/** The Textarea recipe. */
export function textareaRecipe(): CssInJs {
  const root = textareaAnatomy.root.selector;
  return {
    [root]: {
      ...textControlLook(),
      display: "block",
      minHeight: "4rem",
      padding: "0.5rem 0.75rem",
      fieldSizing: "content",
    },
    ...textControlStates(root),
  };
}
