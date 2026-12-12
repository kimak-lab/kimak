import type { ButtonSize } from "../button/button.look.js";
import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { inputAnatomy, type InputPart } from "./input.anatomy.js";

/**
 * Every value of the input `size` look prop. Each size has the height of the Button size of the
 * same name, so an input and a button line up in a Button Group.
 */
export const inputSizes = ["sm", "md", "lg"] as const satisfies readonly ButtonSize[];

/** An input look size, written to `data-size`. */
export type InputSize = (typeof inputSizes)[number];

/** The look vocabulary of the input: `size` on the root. */
export const inputLook = {
  size: {
    attr: "data-size",
    slot: "root",
    values: inputSizes,
    default: "md",
    description:
      "Look-only. Writes data-size for the Tailwind recipe, with the height of the Button size of the same name. Omit it for the md default. Not the native size attribute.",
  },
} as const satisfies Record<string, LookContract<InputPart>>;

/**
 * Anatomy and look attrs for an input. Spread them on any `<input>` that should look like a
 * Kimak input. Omitted props write no attribute.
 *
 * @example
 * ```tsx
 * <input type="search" {...inputAttrs({ size: "sm" })} />
 * ```
 */
export const inputAttrs = /* @__PURE__ */ createPartAttrs(inputAnatomy.root, inputLook);
