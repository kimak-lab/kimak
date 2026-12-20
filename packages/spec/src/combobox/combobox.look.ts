import type { InputSize } from "../input/input.look.js";
import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { comboboxAnatomy, type ComboboxPart } from "./combobox.anatomy.js";

/**
 * Every value of the combobox `size` look prop. Each size has the height of the Input and Select
 * size of the same name, so a combobox lines up with an input in a row.
 */
export const comboboxSizes = ["sm", "md"] as const satisfies readonly InputSize[];

/** A combobox look size, written to `data-size`. */
export type ComboboxSize = (typeof comboboxSizes)[number];

/**
 * The look vocabulary of the combobox: `size` on the control. The combobox has no root element,
 * so the control, the wrapper that is always in the page, carries it.
 */
export const comboboxLook = {
  size: {
    attr: "data-size",
    slot: "control",
    values: comboboxSizes,
    default: "md",
    description:
      "Look-only. Writes data-size on the control for the Tailwind recipe, with the height of the Input size of the same name. Omit it for the md default. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<ComboboxPart>>;

/**
 * Anatomy and look attrs for a combobox control. Spread them on a host `<div>` that should look
 * like the combobox, such as a static preview. Omitted props write no attribute and the recipe
 * applies the defaults. The machine writes the ARIA and `data-state`; add them yourself on a
 * static element.
 *
 * @example
 * ```tsx
 * <div {...comboboxControlAttrs({ size: "sm" })}>
 *   <input {...comboboxInputAttrs()} placeholder="Search…" />
 *   <button type="button" {...comboboxTriggerAttrs()} aria-label="Open" />
 * </div>
 * ```
 */
export const comboboxControlAttrs = /* @__PURE__ */ createPartAttrs(
  comboboxAnatomy.control,
  comboboxLook,
);

/** Anatomy attrs for the text input. */
export const comboboxInputAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.input);

/** Anatomy attrs for the trigger button. */
export const comboboxTriggerAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.trigger);

/** Anatomy attrs for the clear button. */
export const comboboxClearAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.clear);

/** Anatomy attrs for the positioner that wraps the popup. */
export const comboboxPositionerAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.positioner);

/** Anatomy attrs for the popup surface. */
export const comboboxContentAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.content);

/** Anatomy attrs for the listbox. Add `role="listbox"` next to them on a static element. */
export const comboboxListAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.list);

/** Anatomy attrs for an option. The machine writes the role, `data-highlighted`, and `data-disabled`. */
export const comboboxItemAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.item);

/** Anatomy attrs for the text of an option. */
export const comboboxItemTextAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy["item-text"]);

/** Anatomy attrs for the mark of a selected option. Add `aria-hidden="true"` and leave it empty. */
export const comboboxItemIndicatorAttrs = /* @__PURE__ */ createPartAttrs(
  comboboxAnatomy["item-indicator"],
);

/** Anatomy attrs for the empty message. */
export const comboboxEmptyAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.empty);

/** Anatomy attrs for a group of options. */
export const comboboxGroupAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.group);

/** Anatomy attrs for the name of a group. */
export const comboboxLabelAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.label);

/** Anatomy attrs for a separator. Add `aria-hidden="true"` next to them. */
export const comboboxSeparatorAttrs = /* @__PURE__ */ createPartAttrs(comboboxAnatomy.separator);
