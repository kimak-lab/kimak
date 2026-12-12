import { createPartAttrs } from "../look.js";
import { toggleSizes, toggleVariants } from "../toggle/toggle.look.js";
import type { LookContract } from "../types.js";
import { toggleGroupAnatomy, type ToggleGroupPart } from "./toggle-group.anatomy.js";

/**
 * The look vocabulary of the toggle group: `variant` and `size` on the root. Product sugar passes
 * them down to every item, so the whole group looks alike. The values are the Toggle's.
 */
export const toggleGroupLook = {
  variant: {
    attr: "data-variant",
    slot: "root",
    values: toggleVariants,
    default: "default",
    description:
      "Look-only. Writes data-variant on the group and on every item: default is transparent until pressed, outline adds a border. Not a machine prop.",
  },
  size: {
    attr: "data-size",
    slot: "root",
    values: toggleSizes,
    default: "md",
    description:
      "Look-only. Writes data-size on the group and on every item; the heights match the Button sizes. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<ToggleGroupPart>>;

// The item's own `variant` and `size` are part props (listed in `toggleGroupParts.item.props`),
// so this record is not part of `toggleGroupSpec.look`; it only feeds `toggleGroupItemAttrs`.
const itemLook = {
  variant: {
    attr: "data-variant",
    slot: "item",
    values: toggleVariants,
    default: "default",
    description: "Look-only. Writes data-variant on the item.",
  },
  size: {
    attr: "data-size",
    slot: "item",
    values: toggleSizes,
    default: "md",
    description: "Look-only. Writes data-size on the item.",
  },
} as const satisfies Record<string, LookContract<ToggleGroupPart>>;

/**
 * Anatomy and look attrs for a toggle group root. Omitted props write no attribute. The machine
 * writes `role="group"`, `data-orientation`, and `data-disabled`; add them yourself when you
 * spread these on a static element.
 */
export const toggleGroupAttrs = /* @__PURE__ */ createPartAttrs(
  toggleGroupAnatomy.root,
  toggleGroupLook,
);

/**
 * Anatomy and look attrs for a toggle group item. Product sugar writes the group's `variant` and
 * `size` here unless the item sets its own.
 */
export const toggleGroupItemAttrs = /* @__PURE__ */ createPartAttrs(
  toggleGroupAnatomy.item,
  itemLook,
);
