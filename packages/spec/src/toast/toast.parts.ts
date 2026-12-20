import type { PartContract, PropContract } from "../types.js";
import type { ToastPart } from "./toast.anatomy.js";
import { toastTypes } from "./toast.types.js";

const openStates = ["open", "closed"] as const;

/** The per-toast options, documented on `root`: the part that is one toast. */
const toastProps = {
  id: {
    type: "string",
    description:
      "The id of the toast. Generated when omitted. Giving the id of a toast that is still shown updates that toast instead of adding another.",
  },
  title: { type: "string", description: "The main text." },
  description: { type: "string", description: "Secondary text under the title." },
  type: {
    type: toastTypes.map((type) => `"${type}"`).join(" | "),
    description:
      "The kind of the toast. An `error` toast is announced at once; every other kind is announced politely. The kind also sets the default duration: a `loading` toast stays until it is updated or dismissed.",
    default: "default",
  },
  duration: {
    type: "number",
    description:
      "How long the toast stays, in ms. `Infinity` keeps it until it is dismissed. Defaults to the `duration` of the toaster, or `Infinity` for a `loading` toast. `update()` restarts the countdown only when the `type` or the `duration` changes; changing the text keeps it running.",
  },
  dismissible: {
    type: "boolean",
    description:
      "Whether the user can dismiss the toast. A dismissible toast renders a close button and closes on Escape.",
    default: "true",
  },
  action: {
    type: "{ label: string; onClick: () => void }",
    description: "One button that runs `onClick` and then dismisses the toast.",
  },
  onDismiss: {
    type: "() => void",
    description:
      "Called once when the user or code dismisses the toast, including by pressing its action button. Not called when the toast closed because its lifetime ran out.",
  },
  onAutoClose: {
    type: "() => void",
    description:
      "Called once when the toast closes because its lifetime ran out. Not called when the user or code dismissed it.",
  },
  meta: {
    type: "Record<string, unknown>",
    description:
      "Data of your own, kept on the toast for a custom renderer (an icon, a link). It is ignored without one: the default structure does not read it.",
  },
} as const satisfies Record<string, PropContract>;

/** The part contracts of the toast. */
export const toastParts = {
  viewport: {
    slot: "viewport",
    tag: "div",
    role: "region",
    description:
      "The labelled region that holds every visible toast, rendered once by the `Toaster`. It takes focus from the keyboard shortcut. The toasts inside are plain `div` elements in visual order, top to bottom: for a `top` placement the newest comes first, for a `bottom` placement it comes last, so the newest toast is always the one nearest the screen edge.",
    dataAttrs: ["data-placement"],
    ariaAttrs: ["aria-label", "aria-live", "aria-keyshortcuts"],
    props: {
      toaster: {
        type: "Toaster",
        description:
          "The toaster whose toasts this region shows. Create it once with `createToaster()`, outside any component.",
        required: true,
      },
    },
  },
  root: {
    slot: "root",
    tag: "div",
    description:
      'One toast: a live region that announces its text when it appears. Its role is `status` (polite) for every type except `error`, which is `alert` (assertive). It carries `tabindex="-1"` so a click, the shortcut, and Escape can place focus on it. It is a presence part: after it is dismissed it stays in the DOM with `data-state="closed"` until its exit animation ends, and then the adapter removes it from the toaster. A custom `ToastRoot` is a grid: its children that are not the action or the close button share one content column, stacked in document order, so a single wrapper element fills it; a typed toast draws its mark in the column before it.',
    dataAttrs: ["data-state", "data-type", "data-placement", "data-dismissible"],
    dataStates: openStates,
    ariaAttrs: ["aria-live", "aria-atomic"],
    props: toastProps,
  },
  title: {
    slot: "title",
    tag: "div",
    description: "The main text of the toast.",
    dataAttrs: [],
  },
  description: {
    slot: "description",
    tag: "div",
    description: "The secondary text of the toast.",
    dataAttrs: [],
  },
  action: {
    slot: "action",
    tag: "button",
    description:
      "The button of the toast's `action`. Pressing it runs the callback and dismisses the toast.",
    dataAttrs: [],
  },
  close: {
    slot: "close",
    tag: "button",
    description:
      "A button that dismisses the toast. It renders only while the toast is `dismissible`.",
    dataAttrs: [],
    ariaAttrs: ["aria-label"],
  },
} as const satisfies Record<ToastPart, PartContract<ToastPart>>;
