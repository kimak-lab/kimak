"use client";

import { mergeProps } from "@kimak/headless-react";
import { ButtonIndicator, ButtonRoot, type ButtonRootProps } from "@kimak/headless-react/button";
import { buttonAttrs, type ButtonSize, type ButtonVariant } from "./button-attrs.js";

/** Props of {@link Button}: the headless root props plus the look props. */
export interface ButtonProps extends ButtonRootProps {
  /**
   * The look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   *
   * @default "default"
   */
  variant?: ButtonVariant;
  /**
   * The size, written as `data-size`. A `data-size` attribute passed directly wins.
   *
   * @default "md"
   */
  size?: ButtonSize;
}

/**
 * A button with the default look: the headless root with `variant` and `size` written as data
 * attributes, and the loading indicator already inside. Its children are the accessible name.
 *
 * `Button.Root` and `Button.Indicator` are the headless parts, for a custom layout.
 *
 * @example
 * ```tsx
 * <Button variant="outline" loading={saving} onPress={save}>Save</Button>
 * ```
 */
export function Button({ children, variant, size, ...props }: ButtonProps) {
  return (
    <ButtonRoot {...mergeProps(buttonAttrs({ variant, size }), props)}>
      {children}
      <ButtonIndicator />
    </ButtonRoot>
  );
}

/** The headless root, for a button with a custom layout. Same as `ButtonRoot`. */
Button.Root = ButtonRoot;
/** The headless loading indicator. Same as `ButtonIndicator`. */
Button.Indicator = ButtonIndicator;
