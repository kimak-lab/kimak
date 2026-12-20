import type { ComponentSpec } from "../types.js";
import { accordionAria, accordionKeyboard } from "./accordion.a11y.js";
import type { AccordionPart } from "./accordion.anatomy.js";
import { accordionParts } from "./accordion.parts.js";
import type { AccordionEvents, AccordionProps } from "./accordion.types.js";

/** The full contract of the accordion. */
export const accordionSpec = {
  name: "accordion",
  kind: "machine",
  description:
    "A stack of headings that each show and hide one region of content, with one item open at a time or, with `multiple`, any number. Every trigger stays in the tab order, and the arrow keys jump between triggers. The content animates to and from its natural size and unmounts after its exit animation.",
  parts: accordionParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. The trigger and the content of each item derive their ids from it, their part, and the item's value. Generated when omitted.",
    },
    ids: {
      type: 'Partial<Record<"root", string>>',
      description:
        "Overrides the generated root id (`ids.root`), which is the `id` prop by default. Triggers and contents have no overridable id, and the other parts have no id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description:
        "Text direction. In `rtl` with `orientation` `horizontal`, ArrowLeft and ArrowRight swap.",
      default: "ltr",
    },
    multiple: {
      type: "boolean",
      description:
        "Lets any number of items be open. Without it at most one item is open: opening an item closes the others, and pressing the trigger of the open item closes it, so the accordion can always be fully collapsed. To keep one item open at all times, control `value` and ignore a change to an empty array.",
      default: "false",
    },
    value: {
      type: "string[]",
      description:
        "Controlled values of the open items, an array whether `multiple` is set or not. Pair with `onValueChange`. Without `multiple`, pass at most one value: the accordion does not trim a longer array, and every listed item shows as open.",
      controlled: true,
    },
    defaultValue: {
      type: "string[]",
      description:
        "Initial values of the open items when uncontrolled. Content that starts open does not play its opening animation.",
      default: "[]",
    },
    disabled: {
      type: "boolean",
      description:
        "Disables every item: their triggers become natively `disabled`, leave the tab order, and ignore the pointer and the keyboard. The state still follows `value` and `setValue`.",
      default: "false",
    },
    orientation: {
      type: '"horizontal" | "vertical"',
      description:
        "The axis the items are laid out along, which decides the arrow keys that move focus between triggers. Also written as `data-orientation` for the layout.",
      default: "vertical",
    },
    loop: {
      type: "boolean",
      description: "Whether the arrow keys wrap from the last trigger to the first and back.",
      default: "true",
    },
  },
  events: {
    onValueChange: {
      payload: "string[]",
      description:
        "Fired with the values of the open items when the accordion requests a change: on a user toggle and on `setValue`.",
    },
  },
  keyboard: accordionKeyboard,
  aria: accordionAria,
  presence: {
    parts: ["content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<AccordionPart, keyof AccordionProps, keyof AccordionEvents>;
