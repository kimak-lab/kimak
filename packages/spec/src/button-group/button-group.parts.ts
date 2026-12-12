import type { PartContract } from "../types.js";
import type { ButtonGroupPart } from "./button-group.anatomy.js";

/** The part contracts of the button group. */
export const buttonGroupParts = {
  root: {
    slot: "root",
    tag: "div",
    role: "group",
    description: "The container that joins the buttons into one control.",
    dataAttrs: [],
  },
  separator: {
    slot: "separator",
    tag: "div",
    role: "separator",
    description: "A divider between two buttons, for variants without their own border.",
    dataAttrs: [],
    ariaAttrs: ["aria-orientation"],
    props: {
      orientation: {
        type: '"horizontal" | "vertical"',
        description:
          "The axis of the divider. Writes data-orientation and aria-orientation. Use vertical inside a horizontal group.",
        default: "vertical",
      },
    },
  },
  text: {
    slot: "text",
    tag: "div",
    description: "A text segment, such as a URL prefix or a label for an input in the group.",
    dataAttrs: [],
  },
} as const satisfies Record<ButtonGroupPart, PartContract<ButtonGroupPart>>;
