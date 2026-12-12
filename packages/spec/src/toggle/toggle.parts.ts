import type { PartContract } from "../types.js";
import type { TogglePart } from "./toggle.anatomy.js";

/** Every value of a toggle's `data-state`: `on` while pressed, `off` otherwise. */
export const toggleDataStates = ["on", "off"] as const;

/** A toggle's `data-state`. */
export type ToggleDataState = (typeof toggleDataStates)[number];

/** The part contracts of the toggle. */
export const toggleParts = {
  root: {
    slot: "root",
    tag: "button",
    description:
      "The two-state button. A native button whose aria-pressed and data-state follow the pressed state; click, Space, and Enter toggle it.",
    dataAttrs: ["data-state", "data-disabled"],
    dataStates: toggleDataStates,
    ariaAttrs: ["aria-pressed"],
  },
} as const satisfies Record<TogglePart, PartContract<TogglePart>>;
