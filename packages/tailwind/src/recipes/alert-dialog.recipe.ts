// Styles Alert Dialog: the dialog look in a narrower panel and with no corner close button. The
// overlay, the panel, and the header, title, description, and footer come from the Dialog recipe's
// helpers, so the two never drift apart. The action and cancel buttons keep their own anatomy and
// wear the Button look through the Button recipe's helpers, as the Pagination links do: the
// action is a `default` button and the cancel button an `outline` one, in the `md` size, until
// `data-variant` and `data-size` say otherwise.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { alertDialogAnatomy } from "../../../spec/src/alert-dialog/alert-dialog.anatomy";
import { buttonSizes, buttonVariants } from "../../../spec/src/button/button.look";
import { focusRing } from "../theme";
import type { CssInJs } from "../types";
import { buttonChrome, buttonIconBox, buttonSizeLook, buttonVariantLook } from "./button.recipe";
import {
  DIALOG_FOOTER_WIDE_QUERY,
  dialogClosingRule,
  dialogDescriptionLook,
  dialogFooterLook,
  dialogFooterWideLook,
  dialogHeaderLook,
  dialogOverlayKeyframes,
  dialogOverlayLook,
  dialogOverlayMotion,
  dialogPanelKeyframes,
  dialogPanelLook,
  dialogPanelMotion,
  dialogTitleLook,
} from "./dialog.recipe";

/** The widest an alert dialog gets: it asks one question, so it is narrower than a dialog. */
const MAX_INLINE_SIZE = "28rem";

/**
 * The Alert Dialog recipe. It animates like the Dialog (a fade and a small scale, keyed off
 * `data-state`, only when the user has not asked for reduced motion), and shares its keyframes.
 */
export function alertDialogRecipe(): CssInJs {
  const overlay = alertDialogAnatomy.overlay.selector;
  const content = alertDialogAnatomy.content.selector;
  const header = alertDialogAnatomy.header.selector;
  const title = alertDialogAnatomy.title.selector;
  const description = alertDialogAnatomy.description.selector;
  const footer = alertDialogAnatomy.footer.selector;
  const action = alertDialogAnatomy.action.selector;
  const cancel = alertDialogAnatomy.cancel.selector;
  const both = (suffix: string, prefix = "") =>
    `${prefix}${action}${suffix}, ${prefix}${cancel}${suffix}`;
  const outline = buttonVariantLook("outline");
  const fallback = buttonVariantLook("default");

  const buttons: CssInJs = {
    [action]: buttonChrome(),
    [cancel]: { ...buttonChrome(), ...outline.rest },
    [`${action}:hover`]: fallback.hover,
    [`${cancel}:hover`]: outline.hover,
    [`.dark ${cancel}`]: outline.dark ?? {},
    [`.dark ${cancel}:hover`]: outline.darkHover ?? {},
    // Icons inside the buttons, sized as in a Button.
    [both(" svg")]: { pointerEvents: "none", flexShrink: "0", ...buttonIconBox("md") },
    [both("[data-disabled]")]: { pointerEvents: "none", opacity: "0.5" },
    [both(":disabled")]: { pointerEvents: "none", opacity: "0.5" },
  };
  for (const variant of buttonVariants) {
    const look = buttonVariantLook(variant);
    buttons[both(`[data-variant="${variant}"]`)] = look.rest;
    buttons[both(`[data-variant="${variant}"]:hover`)] = look.hover;
  }
  // Dark rules come after every light rule, as in the Button recipe.
  for (const variant of buttonVariants) {
    const look = buttonVariantLook(variant);
    if (look.dark) buttons[both(`[data-variant="${variant}"]`, ".dark ")] = look.dark;
    if (look.darkHover)
      buttons[both(`[data-variant="${variant}"]:hover`, ".dark ")] = look.darkHover;
  }
  // Sizes after variants: the same specificity, so an explicit size overrides the `link` variant's
  // `height: auto; padding: 0`.
  for (const size of buttonSizes) {
    buttons[both(`[data-size="${size}"]`)] = buttonSizeLook(size);
    buttons[both(`[data-size="${size}"] svg`)] = buttonIconBox(size);
  }
  // Last on purpose: the variant rules have the same specificity and set `border-color` and
  // `box-shadow`, so a focus rule emitted before them would lose its ring.
  buttons[both(":focus-visible")] = focusRing();

  return {
    ...dialogOverlayKeyframes(),
    ...dialogPanelKeyframes(),
    [overlay]: dialogOverlayLook(),
    [content]: { ...dialogPanelLook(), maxInlineSize: MAX_INLINE_SIZE },
    [header]: dialogHeaderLook(),
    [title]: dialogTitleLook(),
    [description]: dialogDescriptionLook(),
    [footer]: dialogFooterLook(),
    [DIALOG_FOOTER_WIDE_QUERY]: {
      [footer]: dialogFooterWideLook(),
    },
    ...buttons,
    ...dialogClosingRule(overlay, content),
    "@media (prefers-reduced-motion: no-preference)": {
      ...dialogOverlayMotion(overlay),
      ...dialogPanelMotion(content),
    },
  };
}
