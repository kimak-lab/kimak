import { buttonSizes, buttonVariants } from "../button/button.look.js";
import type { PartContract, PropContract } from "../types.js";
import type { AlertDialogPart } from "./alert-dialog.anatomy.js";

const openStates = ["open", "closed"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the part mounted while closed, for exit animations driven by your own code or for content that must stay in the DOM.",
  default: "false",
} as const satisfies PropContract;

const union = (values: readonly string[]) => values.map((value) => `"${value}"`).join(" | ");

/** The look props of a button part: the Button's `variant` and `size`, written as data attributes. */
const buttonLookProps = (variant: string) =>
  ({
    variant: {
      type: union(buttonVariants),
      description: `Look-only. Gives the button the Button look in this variant, written as \`data-variant\`. Omit it for the \`${variant}\` look. Not a machine prop.`,
      default: variant,
    },
    size: {
      type: union(buttonSizes),
      description:
        "Look-only. Gives the button the Button size, written as `data-size`. Omit it for the `md` size. Not a machine prop.",
      default: "md",
    },
  }) as const satisfies Record<string, PropContract>;

/** The part contracts of the alert dialog. */
export const alertDialogParts = {
  trigger: {
    slot: "trigger",
    tag: "button",
    description: "The button that opens the alert dialog.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
    ariaAttrs: ["aria-haspopup", "aria-expanded", "aria-controls"],
  },
  overlay: {
    slot: "overlay",
    tag: "div",
    description: "The backdrop that covers the page behind the content.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
    props: { forceMount },
  },
  content: {
    slot: "content",
    tag: "div",
    role: "alertdialog",
    description:
      "The alert dialog panel. It takes focus when the dialog opens: on the cancel button, unless `initialFocus` says otherwise.",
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
    description: "The heading that labels the content. An alert dialog needs one.",
    dataAttrs: [],
  },
  description: {
    slot: "description",
    tag: "p",
    description: "The text that describes the content. It says what the decision costs.",
    dataAttrs: [],
  },
  footer: {
    slot: "footer",
    tag: "div",
    description: "A layout part that groups the action and the cancel button.",
    dataAttrs: [],
  },
  action: {
    slot: "action",
    tag: "button",
    description:
      "The button that confirms the decision. A click requests the close (`onOpenChange(false)`) and then runs the consumer's `onClick`; neither stops the other. To keep the alert dialog open while work runs, control `open` and use a `Button` for the action.",
    dataAttrs: [],
    props: buttonLookProps("default"),
  },
  cancel: {
    slot: "cancel",
    tag: "button",
    description:
      "The button that dismisses the alert dialog without acting. It takes focus when the dialog opens, and focus returns to the trigger when it closes.",
    dataAttrs: [],
    props: buttonLookProps("outline"),
  },
} as const satisfies Record<AlertDialogPart, PartContract<AlertDialogPart>>;
