import type { PartContract, PropContract } from "../types.js";
import type { CollapsiblePart } from "./collapsible.anatomy.js";

/** Every value of a collapsible part's `data-state`. */
export const collapsibleDataStates = ["open", "closed"] as const;

/** A collapsible part's `data-state`. */
export type CollapsibleDataState = (typeof collapsibleDataStates)[number];

/** The data attributes every collapsible part writes, so any part can be styled by state. */
const stateDataAttrs = ["data-state", "data-disabled"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the content in the DOM while closed, so what is inside keeps its state (typed text, a form field). The closed content has the `hidden` attribute, so it is not visible, not exposed to assistive technology, and not found by find-in-page. It hides at once, without a closing animation.",
  default: "false",
} as const satisfies PropContract;

/** The part contracts of the collapsible. */
export const collapsibleParts = {
  root: {
    slot: "root",
    tag: "div",
    description: "The element that groups the trigger and the content and carries the state.",
    dataAttrs: stateDataAttrs,
    dataStates: collapsibleDataStates,
  },
  trigger: {
    slot: "trigger",
    tag: "button",
    description:
      "The native button that opens and closes the content. It is natively `disabled` while the collapsible is disabled.",
    dataAttrs: stateDataAttrs,
    dataStates: collapsibleDataStates,
    ariaAttrs: ["aria-expanded", "aria-controls"],
  },
  content: {
    slot: "content",
    tag: "div",
    description:
      "The region that is shown while the collapsible is open. It stays mounted until its exit animation finishes. The animation runs on the measured height of this element, so put vertical padding, borders and margins on an element inside it, not on the content itself.",
    dataAttrs: stateDataAttrs,
    dataStates: collapsibleDataStates,
    props: { forceMount },
    cssVars: {
      "--kimak-collapsible-content-height":
        "The natural height of the content, in px. It is set while the content is mounted, so CSS can animate the height to and from it.",
      "--kimak-collapsible-content-width":
        "The natural width of the content, in px. It is set while the content is mounted, so CSS can animate the width to and from it.",
    },
  },
} as const satisfies Record<CollapsiblePart, PartContract<CollapsiblePart>>;
