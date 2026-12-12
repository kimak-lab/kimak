// Styles Native Select: the Input chrome and states on a native select with the browser arrow
// removed, three sizes whose heights match Input, and a chevron drawn in CSS over the end of the
// select. A `multiple` select is a list box: it grows to its rows and drops the chevron.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { nativeSelectAnatomy } from "../../../spec/src/native-select/native-select.anatomy";
import {
  nativeSelectSizes,
  type NativeSelectSize,
} from "../../../spec/src/native-select/native-select.look";
import { assertNever } from "../assert-never";
import { chevronGlyph } from "../glyphs";
import { mix, tokens } from "../theme";
import type { CssInJs } from "../types";
import { textControlLook, textControlStates } from "./input.recipe";

/** Heights and block paddings per size. Heights equal the Input recipe's sizes. */
function sizeLook(size: NativeSelectSize): CssInJs {
  switch (size) {
    case "sm":
      return { height: "2rem", paddingBlock: "0.25rem" };
    case "md":
      return { height: "2.25rem", paddingBlock: "0.5rem" };
    case "lg":
      return { height: "2.5rem", paddingBlock: "0.5rem" };
    default:
      return assertNever(size, "native select size");
  }
}

/** The Native Select recipe, close to shadcn/ui's native select. */
export function nativeSelectRecipe(): CssInJs {
  const root = nativeSelectAnatomy.root.selector;
  const select = nativeSelectAnatomy.select.selector;
  const icon = nativeSelectAnatomy.icon.selector;
  const multiple = `${select}[multiple]`;

  const recipe: CssInJs = {
    [root]: {
      position: "relative",
      width: "fit-content",
      maxWidth: "100%",
    },
    [`${root}:has(> ${select}:disabled)`]: {
      opacity: "0.5",
    },
    [select]: {
      ...textControlLook(),
      display: "block",
      appearance: "none",
      paddingInlineStart: "0.75rem",
      // Room for the chevron at the end.
      paddingInlineEnd: "2.25rem",
      cursor: "default",
      ...sizeLook("md"),
    },
    ...textControlStates(select),
    // Replaces the disabled rule of `textControlStates()` (same selector): the wrapper dims, so
    // the chevron fades with the select, and the select itself must not dim twice.
    [`${select}:disabled, ${select}[data-disabled]`]: {
      pointerEvents: "none",
      cursor: "not-allowed",
      opacity: "1",
    },
    // Replaces the dark surface rule of `textControlStates()` (same selector) to add the scheme:
    // the open option list then follows the page theme instead of the light system default.
    [`.dark ${select}`]: {
      backgroundColor: mix(tokens.input, 30),
      colorScheme: "dark",
    },
    [`.dark ${select}:hover:enabled`]: {
      backgroundColor: mix(tokens.input, 50),
    },
    // The option list is drawn by the browser; system colors keep it readable in both themes.
    [`${select} option, ${select} optgroup`]: {
      backgroundColor: "Canvas",
      color: "CanvasText",
    },
    [icon]: {
      position: "absolute",
      insetBlockStart: "50%",
      insetInlineEnd: "0.875rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "1rem",
      height: "1rem",
      transform: "translateY(-50%)",
      color: tokens.mutedForeground,
      opacity: "0.5",
      pointerEvents: "none",
      userSelect: "none",
    },
    [`${icon} > svg`]: {
      width: "1rem",
      height: "1rem",
    },
    [`${icon}:empty::before`]: chevronGlyph("block-end", "0.375rem"),
  };

  for (const size of nativeSelectSizes) {
    recipe[`${root}[data-size="${size}"] > ${select}`] = sizeLook(size);
  }

  // After the sizes, with the same specificity: a list box grows to its rows at every size.
  recipe[`${root} > ${multiple}`] = {
    height: "auto",
    paddingInlineEnd: "0.75rem",
  };
  recipe[`${root}:has(> ${multiple}) > ${icon}`] = {
    display: "none",
  };

  return recipe;
}
