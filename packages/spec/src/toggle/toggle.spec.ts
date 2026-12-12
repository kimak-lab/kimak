import type { ComponentSpec } from "../types.js";
import { toggleAria, toggleKeyboard } from "./toggle.a11y.js";
import type { TogglePart } from "./toggle.anatomy.js";
import { toggleLook } from "./toggle.look.js";
import { toggleParts } from "./toggle.parts.js";
import type { ToggleEvents, ToggleProps } from "./toggle.types.js";

/** The full contract of the toggle. */
export const toggleSpec = {
  name: "toggle",
  kind: "machine",
  description:
    "A two-state button that is on or off, such as Bold in a text editor. It holds state, announced with aria-pressed; for an action that runs once per press, use a Button.",
  parts: toggleParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<TogglePart, string>>",
      description: "Overrides generated ids for individual parts.",
    },
    dir: { type: '"ltr" | "rtl"', description: "Text direction.", default: "ltr" },
    pressed: {
      type: "boolean",
      description: "Controlled pressed state. Pair with `onPressedChange`.",
      controlled: true,
    },
    defaultPressed: {
      type: "boolean",
      description: "Initial pressed state when uncontrolled.",
      default: "false",
    },
    disabled: {
      type: "boolean",
      description:
        "Makes the toggle natively disabled: it leaves the tab order and ignores the pointer and the keyboard.",
      default: "false",
    },
  },
  events: {
    onPressedChange: {
      payload: "boolean",
      description:
        "Fired when the toggle requests a new pressed state: on a user press and on `setPressed`.",
    },
  },
  keyboard: toggleKeyboard,
  aria: toggleAria,
  look: toggleLook,
} as const satisfies ComponentSpec<TogglePart, keyof ToggleProps, keyof ToggleEvents>;
