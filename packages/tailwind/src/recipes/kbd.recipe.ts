// Styles Kbd: a small bordered keycap in the text font, and a group that lines up the keys of one
// shortcut.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { kbdAnatomy } from "../../../spec/src/kbd/kbd.anatomy";
import { tokens } from "../theme";
import type { CssInJs } from "../types";

/**
 * The Kbd recipe. The keycap keeps the surrounding font family instead of the browser's
 * monospace default for `kbd`, as shadcn does, so it sits evenly in a sentence or a button.
 */
export function kbdRecipe(): CssInJs {
  const root = kbdAnatomy.root.selector;
  const group = kbdAnatomy.group.selector;
  return {
    [root]: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "0.25rem",
      width: "fit-content",
      minWidth: "1.25rem",
      height: "1.25rem",
      paddingInline: "0.25rem",
      // A border on top of shadcn's muted fill: the fill alone vanishes on a muted surface,
      // such as a sidebar or a code panel.
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: tokens.border,
      borderRadius: tokens.radiusSm,
      backgroundColor: tokens.muted,
      color: tokens.mutedForeground,
      fontFamily: "inherit",
      fontSize: "0.75rem",
      lineHeight: "1",
      fontWeight: "500",
      whiteSpace: "nowrap",
      pointerEvents: "none",
      userSelect: "none",
    },
    [`${root} svg`]: {
      flexShrink: "0",
      width: "0.75rem",
      height: "0.75rem",
    },
    [group]: {
      display: "inline-flex",
      alignItems: "center",
      gap: "0.25rem",
      fontFamily: "inherit",
      fontSize: "0.75rem",
      color: tokens.mutedForeground,
    },
  };
}
