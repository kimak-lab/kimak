// Styles Context Menu: the Dropdown Menu's look under the `context-menu` scope (the popover
// surface of the menu and of its submenus, the rows, the indicator column, the group label,
// separator, shortcut, the chevron of a sub trigger, and the enter / exit motion), built from the
// same helper, with no arrow, motion that scales in from the corner on the pointer, and one rule
// for the area the menu opens from.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { contextMenuAnatomy } from "../../../spec/src/context-menu/context-menu.anatomy";
import type { CssInJs } from "../types";
import { dropdownMenuLook } from "./dropdown-menu.recipe";

/**
 * The Context Menu recipe. The menu looks like the Dropdown Menu's, because both are built from
 * `dropdownMenuLook()`: the surface of the Popover recipe with a small padding, rows whose
 * highlight is their focus indication, and an enter / exit animation keyed off `data-state`,
 * only when the user has not asked for reduced motion.
 *
 * The menu opens with its top start corner on the pointer, so it scales in from that corner:
 * the top left in left-to-right text, the top right in right-to-left text, and the bottom
 * corner on the same side when it flipped above the pointer. Submenus keep the Dropdown Menu's
 * motion, from the edge of their sub trigger.
 *
 * The area is the consumer's: the recipe styles only what a long press on a touch screen needs,
 * which is to keep the browser's callout (the "copy link" sheet on iOS) from starting over the
 * menu. Its own text selection and layout are left alone.
 */
export function contextMenuRecipe(): CssInJs {
  const anatomy = contextMenuAnatomy;
  const content = anatomy.content.selector;

  return {
    ...dropdownMenuLook({
      anatomy,
      motionName: "context-menu",
      // `transform-origin` takes physical keywords: there are no logical ones. The pointer is on
      // the start corner of the content, which is the right one in right-to-left text.
      extraMotion: {
        [`${content}[data-side="bottom"]`]: { transformOrigin: "top left" },
        [`${content}[data-side="bottom"]:dir(rtl)`]: { transformOrigin: "top right" },
        [`${content}[data-side="top"]`]: { transformOrigin: "bottom left" },
        [`${content}[data-side="top"]:dir(rtl)`]: { transformOrigin: "bottom right" },
      },
    }),
    [anatomy.trigger.selector]: {
      // A touch that rests on the area is a long press, which opens the menu: the platform's own
      // callout must not start under it. Look, so it lives here and not in core.
      "-webkit-touch-callout": "none",
    },
  };
}
