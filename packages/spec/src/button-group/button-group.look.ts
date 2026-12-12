import { createPartAttrs } from "../look.js";
import type { LookContract, Orientation } from "../types.js";
import { buttonGroupAnatomy, type ButtonGroupPart } from "./button-group.anatomy.js";

/** Every value of the button group `orientation` look prop. */
export const buttonGroupOrientations = [
  "horizontal",
  "vertical",
] as const satisfies readonly Orientation[];

/** The axis a button group lays its buttons out on, written to `data-orientation`. */
export type ButtonGroupOrientation = (typeof buttonGroupOrientations)[number];

/** The look vocabulary of the button group: `orientation` on the root. */
export const buttonGroupLook = {
  orientation: {
    attr: "data-orientation",
    slot: "root",
    values: buttonGroupOrientations,
    default: "horizontal",
    reflectDefault: true,
    description:
      "Lays the buttons out in a row or a column. Writes data-orientation, which the recipe selects on, so the default is written too.",
  },
} as const satisfies Record<string, LookContract<ButtonGroupPart>>;

// The separator's `orientation` is a part prop (it also sets `aria-orientation`), so it lives in
// `buttonGroupParts.separator.props`, not in `buttonGroupLook`. Its default is the opposite of
// the root's: a vertical divider for a horizontal group.
const separatorLook = {
  orientation: {
    attr: "data-orientation",
    slot: "separator",
    values: buttonGroupOrientations,
    default: "vertical",
    reflectDefault: true,
    description: "The axis of the divider. Writes data-orientation.",
  },
} as const satisfies Record<string, LookContract<ButtonGroupPart>>;

/**
 * Anatomy and look attrs for a button group root. `data-orientation` defaults to
 * `horizontal`. `ButtonGroup` adds `role="group"`; add it yourself when you spread these.
 */
export const buttonGroupAttrs = /* @__PURE__ */ createPartAttrs(
  buttonGroupAnatomy.root,
  buttonGroupLook,
);

/**
 * Anatomy attrs for a button group separator. `data-orientation` defaults to `vertical`, the
 * divider for a horizontal group. Add `role="separator"` and `aria-orientation` yourself.
 */
export const buttonGroupSeparatorAttrs = /* @__PURE__ */ createPartAttrs(
  buttonGroupAnatomy.separator,
  separatorLook,
);

/** Anatomy attrs for a text or label segment inside a button group. */
export const buttonGroupTextAttrs = /* @__PURE__ */ createPartAttrs(buttonGroupAnatomy.text);
