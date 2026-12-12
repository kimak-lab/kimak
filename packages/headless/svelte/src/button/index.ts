import ButtonIndicator from "./indicator.svelte";
import ButtonRoot from "./root.svelte";

export { ButtonIndicator, ButtonRoot };

/** The button parts as one namespace: `Button.Root`, `Button.Indicator`. */
export const Button = {
  Root: ButtonRoot,
  Indicator: ButtonIndicator,
};

export type { ButtonAs, ButtonIndicatorProps, ButtonRootProps } from "./types.js";
export { buttonAnatomy } from "@kimak/spec";
