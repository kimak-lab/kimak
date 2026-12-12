import { ButtonIndicator, ButtonRoot } from "./button.js";

export {
  ButtonIndicator,
  ButtonRoot,
  type ButtonIndicatorProps,
  type ButtonRootProps,
} from "./button.js";
export { buttonAnatomy } from "@kimak/spec";

/**
 * The button parts as one namespace: `Button.Root`, `Button.Indicator`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references
 * that Server Components can render too. The flat names (`ButtonRoot`) are the same components.
 */
export const Button = {
  Root: ButtonRoot,
  Indicator: ButtonIndicator,
};
