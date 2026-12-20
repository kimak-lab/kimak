import type { PartContract } from "../types.js";
import type { AccordionPart } from "./accordion.anatomy.js";

/** Every value of an accordion item's `data-state`. */
export const accordionDataStates = ["open", "closed"] as const;

/** An accordion part's `data-state`. */
export type AccordionDataState = (typeof accordionDataStates)[number];

/** The part contracts of the accordion. */
export const accordionParts = {
  root: {
    slot: "root",
    tag: "div",
    description:
      "The container of the items. It carries the id, the direction, and the orientation, and renders no role of its own.",
    dataAttrs: ["data-orientation", "data-disabled"],
  },
  item: {
    slot: "item",
    tag: "div",
    description:
      "One section of the accordion: a header with its trigger and the content that trigger shows. It carries the state of the section, so the section can be styled as one.",
    dataAttrs: ["data-state", "data-disabled", "data-orientation"],
    dataStates: accordionDataStates,
    props: {
      value: {
        type: "string",
        description:
          "The value the item adds to the accordion's value while it is open. Unique within the accordion, and not empty.",
        required: true,
      },
      disabled: {
        type: "boolean",
        description:
          "Makes the trigger of this item natively disabled. The arrow keys skip it. A disabled accordion disables every item.",
        default: "false",
      },
    },
  },
  header: {
    slot: "header",
    tag: "h3",
    description:
      "The heading that wraps the trigger. Its level is yours to choose: render another heading element with `render` in React or `as` in Vue and Svelte so the level fits the page outline.",
    dataAttrs: ["data-state"],
    dataStates: accordionDataStates,
  },
  trigger: {
    slot: "trigger",
    tag: "button",
    description:
      "The native button that opens and closes the content of its item. It is natively `disabled` while its item or the accordion is disabled, and it stays in the tab order otherwise.",
    dataAttrs: ["data-state", "data-disabled", "data-orientation", "data-value"],
    dataStates: accordionDataStates,
    ariaAttrs: ["aria-expanded", "aria-controls"],
  },
  content: {
    slot: "content",
    tag: "div",
    role: "region",
    description:
      "The region that is shown while its item is open. It stays mounted until its exit animation finishes. It animates its height, so it carries no padding: put the layout in the body.",
    dataAttrs: ["data-state", "data-disabled", "data-orientation"],
    dataStates: accordionDataStates,
    ariaAttrs: ["aria-labelledby"],
    props: {
      forceMount: {
        type: "boolean",
        description:
          "Keeps the content in the DOM while its item is closed, so what is inside keeps its state (typed text, a form field). The closed content has the `hidden` attribute, so it is not visible, not exposed to assistive technology, and not found by find-in-page. It hides at once, without a closing animation.",
        default: "false",
      },
    },
    cssVars: {
      "--kimak-accordion-content-height":
        "The natural height of the content, in px. It is set while the content is mounted, so CSS can animate the height to and from it.",
      "--kimak-accordion-content-width":
        "The natural width of the content, in px. It is set while the content is mounted, so CSS can animate the width to and from it.",
    },
  },
  body: {
    slot: "body",
    tag: "div",
    description:
      "The layout wrapper inside the content. It carries the padding and the text size, because the content itself animates its height down to zero and cannot hold padding.",
    dataAttrs: [],
  },
} as const satisfies Record<AccordionPart, PartContract<AccordionPart>>;
