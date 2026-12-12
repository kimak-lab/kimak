import type { PartContract } from "../types.js";
import type { TabsPart } from "./tabs.anatomy.js";

/** Every value of a tab trigger's or panel's `data-state`. */
export const tabsDataStates = ["active", "inactive"] as const;

/** A tab trigger's or panel's `data-state`: `active` for the selected tab and its panel. */
export type TabsDataState = (typeof tabsDataStates)[number];

/** The part contracts of tabs. */
export const tabsParts = {
  root: {
    slot: "root",
    tag: "div",
    description:
      "The container of the list and the panels. It carries the id and the direction, and renders no role of its own.",
    dataAttrs: ["data-orientation"],
  },
  list: {
    slot: "list",
    tag: "div",
    role: "tablist",
    description:
      "The container of the triggers. While focus is outside the list it is the list's only tab stop and forwards focus to the active tab, or to the first enabled tab.",
    dataAttrs: ["data-orientation"],
    ariaAttrs: ["aria-orientation"],
  },
  trigger: {
    slot: "trigger",
    tag: "button",
    role: "tab",
    description:
      "One tab. A native button with `role=tab` that selects its panel on click, Space, and Enter, and on focus while `activationMode` is `automatic`; the arrow keys move focus between tabs.",
    dataAttrs: ["data-state", "data-disabled", "data-orientation", "data-value"],
    dataStates: tabsDataStates,
    ariaAttrs: ["aria-selected", "aria-controls"],
    props: {
      value: {
        type: "string",
        description:
          "The value that identifies the tab. Unique within the tabs, and not empty: an empty value is never selected. The panel with the same value is the one this tab shows.",
        required: true,
      },
      disabled: {
        type: "boolean",
        description:
          "Makes the trigger natively disabled: it cannot be selected and the arrow keys skip it.",
        default: "false",
      },
    },
  },
  content: {
    slot: "content",
    tag: "div",
    role: "tabpanel",
    description:
      "The panel of one tab. It is rendered only while its tab is selected, and its `data-state` is `inactive` while an exit animation runs. It is focusable so keyboard users can reach its content. With `forceMount` it stays in the DOM while its tab is not selected, and it then has the `hidden` attribute.",
    dataAttrs: ["data-state", "data-orientation"],
    dataStates: tabsDataStates,
    ariaAttrs: ["aria-labelledby"],
    props: {
      value: {
        type: "string",
        description:
          "The value of the tab that shows this panel. It must not be empty: an empty value is never selected.",
        required: true,
      },
      forceMount: {
        type: "boolean",
        description:
          "Keeps the panel mounted while its tab is not selected, for content that must stay in the DOM or for state that must survive a tab change. The panel then has the `hidden` attribute until its tab is selected. Without `forceMount` the panel is never `hidden`: it is removed once its exit animation ends.",
        default: "false",
      },
    },
  },
} as const satisfies Record<TabsPart, PartContract<TabsPart>>;
