import type { ComponentSpec } from "../types.js";
import { toastAria, toastKeyboard } from "./toast.a11y.js";
import type { ToastPart } from "./toast.anatomy.js";
import { toastParts } from "./toast.parts.js";
import { toastPlacements, type ToasterProps } from "./toast.types.js";

/**
 * The full contract of the toast.
 *
 * The root props are the options of the toaster: they are given to `createToaster()` and shown
 * with the `Toaster` component. The options of one toast are the props of the `root` part.
 */
export const toastSpec = {
  name: "toast",
  kind: "machine",
  description:
    "Short messages that appear at an edge of the screen, tell the user that something happened, and go away on their own. Headless: consumers style parts via `data-slot`. A toast is created from anywhere with a function call (`toaster.success('Saved')`), not by rendering a component; one `Toaster` component, rendered once, shows them.",
  parts: toastParts,
  host: "viewport",
  props: {
    dir: {
      type: '"ltr" | "rtl"',
      description:
        "Text direction of the region and its toasts. Without it the region emits no `dir` and follows the direction of the document, so `start` and `end` placements mirror on a right-to-left page.",
    },
    placement: {
      type: toastPlacements.map((placement) => `"${placement}"`).join(" | "),
      description:
        "Which edge of the screen the toasts stack against. `start` and `end` are logical: `end` is the right edge in left-to-right text and the left edge in right-to-left text.",
      default: "bottom-end",
    },
    duration: {
      type: "number",
      description:
        "How long a toast stays, in ms, when it sets no `duration` of its own. `Infinity` never closes a toast by itself. A `loading` toast defaults to `Infinity`.",
      default: "5000",
    },
    max: {
      type: "number",
      description:
        "The number of toasts shown at once. Newer toasts wait in a queue, in order, and appear as others leave. A queued toast does not start its lifetime until it is shown.",
      default: "3",
    },
    label: {
      type: "string",
      description: "The accessible name of the region.",
      default: "Notifications",
    },
    closeLabel: {
      type: "string",
      description:
        "The accessible name of the close button of every toast, for a page in another language.",
      default: "Close",
    },
    hotkey: {
      type: "string[]",
      description:
        "The keys that move focus to the region, each written as modifiers and a key joined by `+` (`F8`, `Alt+T`, `Control+Shift+M`). An empty list turns the shortcut off.",
      default: '["F8"]',
    },
    pauseOnInteraction: {
      type: "boolean",
      description:
        "Pause every lifetime while the pointer is over the region or focus is inside it. The remaining time is kept, and the lifetimes continue when both have left.",
      default: "true",
    },
    pauseOnPageIdle: {
      type: "boolean",
      description:
        "Pause every lifetime while the page is hidden, for example in another tab or a minimized window.",
      default: "true",
    },
  },
  events: {},
  keyboard: toastKeyboard,
  aria: toastAria,
  presence: {
    parts: ["root"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<ToastPart, keyof ToasterProps, never>;
