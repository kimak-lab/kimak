import type { InputSize } from "../input/input.look.js";
import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { selectAnatomy, type SelectPart } from "./select.anatomy.js";

/**
 * Every value of the select `size` look prop. Each size has the height of the Input and Native
 * Select size of the same name, so a select lines up with an input in a row.
 */
export const selectSizes = ["sm", "md"] as const satisfies readonly InputSize[];

/** A select look size, written to `data-size`. */
export type SelectSize = (typeof selectSizes)[number];

/**
 * The look vocabulary of the select: `size` on the trigger. The select has no root element, so
 * the trigger, the one element that is always in the page, carries it.
 */
export const selectLook = {
  size: {
    attr: "data-size",
    slot: "trigger",
    values: selectSizes,
    default: "md",
    description:
      "Look-only. Writes data-size on the trigger for the Tailwind recipe, with the height of the Input size of the same name. Omit it for the md default. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<SelectPart>>;

/**
 * Anatomy and look attrs for a select trigger. Spread them on a host `<button>` that should look
 * like the select, such as a static preview. Omitted props write no attribute and the recipe
 * applies the defaults. The machine writes the role, the ARIA, and `data-state`; add them
 * yourself on a static element.
 *
 * @example
 * ```tsx
 * <button type="button" {...selectTriggerAttrs({ size: "sm" })}>
 *   <span {...selectValueAttrs()}>Apple</span>
 *   <span {...selectIconAttrs()} aria-hidden="true" />
 * </button>
 * ```
 */
export const selectTriggerAttrs = /* @__PURE__ */ createPartAttrs(
  selectAnatomy.trigger,
  selectLook,
);

/** Anatomy attrs for the value inside the trigger. Add `data-placeholder` while it shows a placeholder. */
export const selectValueAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.value);

/** Anatomy attrs for the chevron slot. Add `aria-hidden="true"` next to them and leave it empty. */
export const selectIconAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.icon);

/** Anatomy attrs for the positioner that wraps the list. */
export const selectPositionerAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.positioner);

/** Anatomy attrs for the list. Spread them on any element that should look like the select's list. */
export const selectContentAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.content);

/** Anatomy attrs for an option. The machine writes the role, `data-highlighted`, and `data-disabled`. */
export const selectItemAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.item);

/** Anatomy attrs for the text of an option. */
export const selectItemTextAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy["item-text"]);

/** Anatomy attrs for the mark of the selected option. Add `aria-hidden="true"` and leave it empty. */
export const selectItemIndicatorAttrs = /* @__PURE__ */ createPartAttrs(
  selectAnatomy["item-indicator"],
);

/** Anatomy attrs for a group of options. */
export const selectGroupAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.group);

/** Anatomy attrs for the name of a group. */
export const selectLabelAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.label);

/** Anatomy attrs for a separator. Add `aria-hidden="true"` next to them. */
export const selectSeparatorAttrs = /* @__PURE__ */ createPartAttrs(selectAnatomy.separator);
