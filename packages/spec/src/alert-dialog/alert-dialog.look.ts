import { buttonSizes, buttonVariants } from "../button/button.look.js";
import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { alertDialogAnatomy, type AlertDialogPart } from "./alert-dialog.anatomy.js";

/**
 * The look vocabulary of the action button: the Button's `variant` and `size`. Private: the
 * docs list them as props of the `action` part. Nothing is written when a prop is omitted, so
 * the recipe's base rule (the `default` variant in the `md` size) applies.
 */
const actionLook = {
  variant: {
    attr: "data-variant",
    slot: "action",
    values: buttonVariants,
    default: "default",
    description:
      "Look-only. Writes data-variant for the Tailwind recipe, which gives the part the Button look. Not a machine prop.",
  },
  size: {
    attr: "data-size",
    slot: "action",
    values: buttonSizes,
    default: "md",
    description:
      "Look-only. Writes data-size for the Tailwind recipe, which gives the part the Button look. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<AlertDialogPart>>;

/** The look vocabulary of the cancel button: the same as the action's, with an `outline` default. */
const cancelLook = {
  variant: { ...actionLook.variant, slot: "cancel", default: "outline" },
  size: { ...actionLook.size, slot: "cancel" },
} as const satisfies Record<string, LookContract<AlertDialogPart>>;

/**
 * Anatomy attrs for alert dialog content. Spread them on any element that should look like alert
 * dialog content without the machine, such as a static preview of an alert dialog.
 */
export const alertDialogContentAttrs = /* @__PURE__ */ createPartAttrs(alertDialogAnatomy.content);

/**
 * Anatomy and look attrs for the action button. `variant` and `size` take the Button's values
 * and write `data-variant` and `data-size`; omitted props write nothing.
 *
 * @example
 * ```tsx
 * <button {...alertDialogActionAttrs({ variant: "destructive" })}>Delete</button>
 * ```
 */
export const alertDialogActionAttrs = /* @__PURE__ */ createPartAttrs(
  alertDialogAnatomy.action,
  actionLook,
);

/**
 * Anatomy and look attrs for the cancel button. `variant` and `size` take the Button's values
 * and write `data-variant` and `data-size`; omitted props write nothing.
 */
export const alertDialogCancelAttrs = /* @__PURE__ */ createPartAttrs(
  alertDialogAnatomy.cancel,
  cancelLook,
);
