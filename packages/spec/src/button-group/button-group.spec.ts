import type { ComponentSpec } from "../types.js";
import { buttonGroupAria, buttonGroupKeyboard } from "./button-group.a11y.js";
import type { ButtonGroupPart } from "./button-group.anatomy.js";
import { buttonGroupLook } from "./button-group.look.js";
import { buttonGroupParts } from "./button-group.parts.js";

/** The full contract of the button group. */
export const buttonGroupSpec = {
  name: "button-group",
  kind: "look",
  description:
    "Joins related action buttons into one control. Look-only: it has no machine and renders a role=group container, optional separators, and text segments.",
  parts: buttonGroupParts,
  props: {},
  events: {},
  keyboard: buttonGroupKeyboard,
  aria: buttonGroupAria,
  look: buttonGroupLook,
} as const satisfies ComponentSpec<ButtonGroupPart, never, never>;
