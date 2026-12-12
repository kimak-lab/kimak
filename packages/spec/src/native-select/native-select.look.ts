import type { InputSize } from "../input/input.look.js";
import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { nativeSelectAnatomy, type NativeSelectPart } from "./native-select.anatomy.js";

/**
 * Every value of the native select `size` look prop. Each size has the height of the Input
 * size of the same name, so a select lines up with an input and a button.
 */
export const nativeSelectSizes = ["sm", "md", "lg"] as const satisfies readonly InputSize[];

/** A native select look size, written to `data-size`. */
export type NativeSelectSize = (typeof nativeSelectSizes)[number];

/** The look vocabulary of the native select: `size` on the root. */
export const nativeSelectLook = {
  size: {
    attr: "data-size",
    slot: "root",
    values: nativeSelectSizes,
    default: "md",
    description:
      "Look-only. Writes data-size on the wrapper for the Tailwind recipe, with the height of the Input size of the same name. Omit it for the md default. Not the native size attribute, which turns the select into a list box.",
  },
} as const satisfies Record<string, LookContract<NativeSelectPart>>;

/**
 * Anatomy and look attrs for the native select wrapper. Omitted props write no attribute.
 *
 * @example
 * ```tsx
 * <div {...nativeSelectAttrs({ size: "sm" })}>
 *   <select {...nativeSelectSelectAttrs()}>…</select>
 *   <span {...nativeSelectIconAttrs()} aria-hidden="true" />
 * </div>
 * ```
 */
export const nativeSelectAttrs = /* @__PURE__ */ createPartAttrs(
  nativeSelectAnatomy.root,
  nativeSelectLook,
);

/** Anatomy attrs for the native `<select>` inside the wrapper. */
export const nativeSelectSelectAttrs = /* @__PURE__ */ createPartAttrs(nativeSelectAnatomy.select);

/** Anatomy attrs for the chevron. Add `aria-hidden="true"` next to them and leave it empty. */
export const nativeSelectIconAttrs = /* @__PURE__ */ createPartAttrs(nativeSelectAnatomy.icon);
