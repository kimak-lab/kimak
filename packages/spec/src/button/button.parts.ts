import type { PartContract } from "../types.js";
import type { ButtonPart } from "./button.anatomy.js";

/** The part contracts of the button. */
export const buttonParts = {
  root: {
    slot: "root",
    tag: "button",
    description: "The pressable element. A native button unless composed onto a link.",
    dataAttrs: ["data-disabled", "data-loading"],
    ariaAttrs: ["aria-disabled", "aria-busy"],
  },
  indicator: {
    slot: "indicator",
    tag: "span",
    description: "A slot for the loading spinner, shown while the button is loading.",
    dataAttrs: ["data-loading"],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<ButtonPart, PartContract<ButtonPart>>;
