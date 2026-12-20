import type { ComponentSpec } from "../types.js";
import { tabsAria, tabsKeyboard } from "./tabs.a11y.js";
import type { TabsPart } from "./tabs.anatomy.js";
import { tabsParts } from "./tabs.parts.js";
import type { TabsEvents, TabsProps } from "./tabs.types.js";

/** The full contract of tabs. */
export const tabsSpec = {
  name: "tabs",
  kind: "machine",
  description:
    "A set of tabs that each show one panel of content, one panel at a time. It is one tab stop, and the arrow keys move focus between the tabs and, by default, select them. For navigation between pages, use links.",
  parts: tabsParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. The list gets `<id>:list`, and each trigger and panel an id made from `<id>`, its part, and its value. Generated when omitted.",
    },
    ids: {
      type: 'Partial<Record<"root" | "list", string>>',
      description:
        "Overrides the generated root id (`ids.root`), which is the `id` prop by default, and the list id (`ids.list`). Triggers and panels have no overridable id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description: "Text direction. In `rtl`, ArrowLeft and ArrowRight swap.",
      default: "ltr",
    },
    value: {
      type: "string",
      description:
        "Controlled value of the selected tab. Pair with `onValueChange`. An empty string selects no tab, so a controlled parent can clear the selection. The tabs should be given a `defaultValue` or a `value`: without one no tab is selected and no panel shows. The value is not checked against `disabled`: a disabled tab named here is selected and shows its panel.",
      controlled: true,
    },
    defaultValue: {
      type: "string",
      description:
        "Initial value of the selected tab when uncontrolled. Without it no tab is selected and no panel shows, and the first enabled tab is the tab stop.",
    },
    orientation: {
      type: '"horizontal" | "vertical"',
      description:
        "The axis the tabs are laid out along, which decides the arrow keys that move focus. Also written as `data-orientation` and `aria-orientation`.",
      default: "horizontal",
    },
    loop: {
      type: "boolean",
      description: "Whether the arrow keys wrap from the last tab to the first and back.",
      default: "true",
    },
    activationMode: {
      type: '"automatic" | "manual"',
      description:
        "When a tab is selected. With `automatic` a tab is selected as soon as it receives focus. With `manual` focus and selection are separate, and Space, Enter, or a click selects.",
      default: "automatic",
    },
  },
  events: {
    onValueChange: {
      payload: "string",
      description:
        "Fired with the value of the tab the tabs request to select: on a user selection and on `setValue`. It does not fire when that tab is already selected.",
    },
  },
  keyboard: tabsKeyboard,
  aria: tabsAria,
  presence: {
    parts: ["content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<TabsPart, keyof TabsProps, keyof TabsEvents>;
