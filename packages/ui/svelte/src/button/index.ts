import { ButtonIndicator, ButtonRoot } from "@kimak/headless-svelte";
import ButtonComponent from "./button.svelte";

/**
 * The look-aware button. Also carries the headless parts as static members
 * (`Button.Root`, `Button.Indicator`) for custom trees.
 */
export const Button = Object.assign(ButtonComponent, {
  Root: ButtonRoot,
  Indicator: ButtonIndicator,
});

export type { ButtonProps } from "./button.svelte";
export {
  ButtonIndicator,
  ButtonRoot,
  type ButtonIndicatorProps,
  type ButtonRootProps,
} from "@kimak/headless-svelte";
export {
  buttonAttrs,
  buttonSizes,
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from "./button-attrs.js";
