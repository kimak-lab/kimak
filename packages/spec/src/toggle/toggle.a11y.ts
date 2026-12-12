import type { KeyBinding } from "../types.js";
import type { TogglePart } from "./toggle.anatomy.js";

/**
 * The keys of the toggle. The root is a native button, so both keys activate it natively
 * (WAI-ARIA button pattern, toggle button).
 */
export const toggleKeyboard = [
  {
    key: "Space",
    code: "Space",
    slot: "root",
    when: "The toggle has focus and is not disabled.",
    then: "Toggles the pressed state.",
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "root",
    when: "The toggle has focus and is not disabled.",
    then: "Toggles the pressed state.",
  },
] as const satisfies readonly KeyBinding<TogglePart>[];

/** What the toggle does for assistive technology. */
export const toggleAria = [
  "The root is a native button element, so its role is implicit.",
  "aria-pressed is true while the toggle is on and false while it is off, so screen readers announce it as a toggle button.",
  "Keep the accessible name the same in both states: aria-pressed already announces the state, and a label that changes with it (Mute / Unmute) would announce it twice.",
  "An icon-only toggle needs aria-label.",
  "disabled is native disabled: the toggle leaves the tab order.",
] as const;
