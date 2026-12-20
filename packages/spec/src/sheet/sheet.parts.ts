import type { PartContract, PropContract } from "../types.js";
import type { SheetPart } from "./sheet.anatomy.js";

const openStates = ["open", "closed"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the part mounted while closed, for exit animations driven by your own code or for content that must stay in the DOM.",
  default: "false",
} as const satisfies PropContract;

/** The part contracts of the sheet. */
export const sheetParts = {
  trigger: {
    slot: "trigger",
    tag: "button",
    description: "The button that opens the sheet.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
    ariaAttrs: ["aria-haspopup", "aria-expanded", "aria-controls"],
  },
  overlay: {
    slot: "overlay",
    tag: "div",
    description:
      "The backdrop that covers the page behind the content. It renders only while the sheet is modal: a non-modal sheet leaves the page visible and usable.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
    props: { forceMount },
  },
  content: {
    slot: "content",
    tag: "div",
    role: "dialog",
    description:
      "The sheet panel, fixed to one edge of the screen. It takes focus when the sheet opens.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
    ariaAttrs: ["aria-modal", "aria-labelledby", "aria-describedby"],
    props: { forceMount },
  },
  header: {
    slot: "header",
    tag: "div",
    description: "A layout part that groups the title and the description.",
    dataAttrs: [],
  },
  title: {
    slot: "title",
    tag: "h2",
    description: "The heading that labels the content.",
    dataAttrs: [],
  },
  description: {
    slot: "description",
    tag: "p",
    description: "The text that describes the content.",
    dataAttrs: [],
  },
  footer: {
    slot: "footer",
    tag: "div",
    description: "A layout part that groups the actions of the sheet.",
    dataAttrs: [],
  },
  close: {
    slot: "close",
    tag: "button",
    description: "A button that closes the sheet and returns focus to the trigger.",
    dataAttrs: [],
  },
} as const satisfies Record<SheetPart, PartContract<SheetPart>>;
