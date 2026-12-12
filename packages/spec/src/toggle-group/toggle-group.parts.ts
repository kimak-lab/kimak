import { toggleDataStates } from "../toggle/toggle.parts.js";
import type { PartContract } from "../types.js";
import type { ToggleGroupPart } from "./toggle-group.anatomy.js";

/** The part contracts of the toggle group. */
export const toggleGroupParts = {
  root: {
    slot: "root",
    tag: "div",
    role: "group",
    description:
      "The container of the items. While focus is outside the group it is the group's only tab stop and forwards focus to the first pressed item, or to the first enabled item.",
    dataAttrs: ["data-orientation", "data-disabled"],
  },
  item: {
    slot: "item",
    tag: "button",
    description:
      "One toggle button of the group. A native button with aria-pressed that turns on or off on click, Space, and Enter; the arrow keys move focus between items.",
    dataAttrs: ["data-state", "data-disabled", "data-orientation", "data-value"],
    dataStates: toggleDataStates,
    ariaAttrs: ["aria-pressed"],
    props: {
      value: {
        type: "string",
        description:
          "The value the item adds to the group's value while it is on. Unique within the group.",
        required: true,
      },
      disabled: {
        type: "boolean",
        description:
          "Makes this item natively disabled. The arrow keys skip it. A disabled group disables every item.",
        default: "false",
      },
      variant: {
        type: '"default" | "outline"',
        description:
          "Look-only, in product sugar. Writes data-variant on the item. Defaults to the group's variant.",
        default: "default",
      },
      size: {
        type: '"sm" | "md" | "lg"',
        description:
          "Look-only, in product sugar. Writes data-size on the item. Defaults to the group's size.",
        default: "md",
      },
    },
  },
} as const satisfies Record<ToggleGroupPart, PartContract<ToggleGroupPart>>;
