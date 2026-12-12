import { fieldStateDataAttrs } from "../field/field.parts.js";
import type { PartContract } from "../types.js";
import type { NativeSelectPart } from "./native-select.anatomy.js";

/** The part contracts of the native select. */
export const nativeSelectParts = {
  root: {
    slot: "root",
    tag: "div",
    description:
      "The wrapper that positions the chevron over the select. It is as wide as the select.",
    // `data-size` is look vocabulary (`nativeSelectLook`), written by product sugar.
    dataAttrs: [],
    props: {
      rootProps: {
        type: "object",
        description: "Attributes for the wrapper, such as a width class.",
      },
    },
  },
  select: {
    slot: "select",
    tag: "select",
    description:
      "The native select. Inside a Field it is the field's control: it takes the control id, is described by the field's messages, and carries the field state.",
    // Emitted only inside a Field, from the field's control binding.
    dataAttrs: fieldStateDataAttrs,
    ariaAttrs: ["aria-invalid", "aria-describedby"],
  },
  icon: {
    slot: "icon",
    tag: "span",
    description:
      "The chevron, drawn by the recipe. It is hidden from assistive technology and lets clicks through to the select.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<NativeSelectPart, PartContract<NativeSelectPart>>;
