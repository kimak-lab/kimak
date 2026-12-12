import { ButtonIndicator, ButtonRoot } from "./button.js";

export {
  ButtonIndicator,
  ButtonRoot,
  type ButtonAs,
  type ButtonIndicatorProps,
  type ButtonRootProps,
} from "./button.js";
export { buttonAnatomy } from "@kimak/spec";

/** The button parts as one namespace: `Button.Root`, `Button.Indicator`. */
export const Button = {
  Root: ButtonRoot,
  Indicator: ButtonIndicator,
};
