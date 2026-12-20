import type { ComponentSpec } from "../types.js";
import { collapsibleAria, collapsibleKeyboard } from "./collapsible.a11y.js";
import type { CollapsiblePart } from "./collapsible.anatomy.js";
import { collapsibleParts } from "./collapsible.parts.js";
import type { CollapsibleEvents, CollapsibleProps } from "./collapsible.types.js";

/** The full contract of the collapsible. */
export const collapsibleSpec = {
  name: "collapsible",
  kind: "machine",
  description:
    "A trigger that shows and hides one region of content. The content animates to and from its natural size, which the component measures and exposes as CSS variables, and it unmounts after its exit animation.",
  parts: collapsibleParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<CollapsiblePart, string>>",
      description: "Overrides generated ids for individual parts.",
    },
    dir: { type: '"ltr" | "rtl"', description: "Text direction.", default: "ltr" },
    open: {
      type: "boolean",
      description: "Controlled open state. Pair with `onOpenChange`.",
      controlled: true,
    },
    defaultOpen: {
      type: "boolean",
      description:
        "Initial open state when uncontrolled. Content that starts open does not play its opening animation.",
      default: "false",
    },
    disabled: {
      type: "boolean",
      description:
        "Stops the user from toggling the collapsible. The trigger becomes natively `disabled`. The state still follows `open` and `setOpen`.",
      default: "false",
    },
  },
  events: {
    onOpenChange: {
      payload: "boolean",
      description:
        "Fired when the collapsible requests an open state change: on a user toggle and on `setOpen`.",
    },
  },
  keyboard: collapsibleKeyboard,
  aria: collapsibleAria,
  presence: {
    parts: ["content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<
  CollapsiblePart,
  keyof CollapsibleProps,
  keyof CollapsibleEvents
>;
