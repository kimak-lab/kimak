// Styles Tabs in the shadcn/ui look: a muted, rounded list whose active trigger is a raised
// surface (background, foreground color, a soft shadow), and a panel that takes the remaining
// space. The root is a column, or a row when vertical, and the list follows the orientation.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { tabsAnatomy } from "../../../spec/src/tabs/tabs.anatomy";
import { focusRing, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The Tabs recipe. */
export function tabsRecipe(): CssInJs {
  const root = tabsAnatomy.root.selector;
  const list = tabsAnatomy.list.selector;
  const trigger = tabsAnatomy.trigger.selector;
  const content = tabsAnatomy.content.selector;

  return {
    [root]: {
      display: "flex",
      flexDirection: "column",
      gap: "0.5rem",
    },
    [`${root}[data-orientation="vertical"]`]: {
      flexDirection: "row",
    },
    [list]: {
      boxSizing: "border-box",
      display: "inline-flex",
      width: "fit-content",
      alignItems: "center",
      justifyContent: "center",
      padding: "3px",
      borderRadius: tokens.radiusLg,
      backgroundColor: tokens.muted,
      color: tokens.mutedForeground,
    },
    [`${list}[data-orientation="vertical"]`]: {
      flexDirection: "column",
      alignItems: "stretch",
      justifyContent: "flex-start",
      height: "fit-content",
    },
    [trigger]: {
      boxSizing: "border-box",
      position: "relative",
      display: "inline-flex",
      flex: "1 1 0%",
      alignItems: "center",
      justifyContent: "center",
      gap: "0.375rem",
      height: "1.75rem",
      margin: "0",
      paddingBlock: "0.25rem",
      paddingInline: "0.5rem",
      whiteSpace: "nowrap",
      font: "inherit",
      fontSize: "0.875rem",
      fontWeight: "500",
      lineHeight: "1.25",
      color: "inherit",
      backgroundColor: "transparent",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "transparent",
      borderRadius: tokens.radiusMd,
      outline: "none",
      boxShadow: "none",
      cursor: "default",
      transition: "color 150ms, background-color 150ms, box-shadow 150ms, border-color 150ms",
    },
    [`${trigger}[data-orientation="vertical"]`]: {
      flex: "0 0 auto",
      justifyContent: "flex-start",
    },
    [`${trigger}:hover`]: {
      color: tokens.foreground,
    },
    // After hover: the active surface wins over the hover color, which has the same specificity.
    [`${trigger}[data-state="active"]`]: {
      color: tokens.foreground,
      backgroundColor: tokens.background,
      borderColor: tokens.input,
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    },
    [`${trigger}:disabled, ${trigger}[data-disabled]`]: {
      pointerEvents: "none",
      opacity: "0.5",
    },
    [`${trigger} svg`]: {
      pointerEvents: "none",
      flexShrink: "0",
      width: "1rem",
      height: "1rem",
    },
    [content]: {
      flex: "1 1 0%",
      minWidth: "0",
      borderRadius: tokens.radiusMd,
      outline: "none",
    },
    // Last, after the state rules that set `border-color` and `box-shadow` with the same
    // specificity, so the ring is not overridden.
    [`${trigger}:focus-visible`]: focusRing(),
    [`${content}:focus-visible`]: focusRing(),
  };
}
