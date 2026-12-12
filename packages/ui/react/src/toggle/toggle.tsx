"use client";

import { mergeProps } from "@kimak/headless-react";
import { ToggleRoot, type ToggleRootProps } from "@kimak/headless-react/toggle";
import { toggleAttrs, type ToggleSize, type ToggleVariant } from "./toggle-attrs.js";

/** Props of {@link Toggle}: the headless root props plus the look props. */
export interface ToggleProps extends ToggleRootProps {
  /**
   * The look, written as `data-variant`: `default` is transparent until pressed, `outline` adds
   * a border. A `data-variant` attribute passed directly wins.
   *
   * @default "default"
   */
  variant?: ToggleVariant;
  /**
   * The size, written as `data-size`; the heights match the Button sizes. A `data-size`
   * attribute passed directly wins.
   *
   * @default "md"
   */
  size?: ToggleSize;
}

/**
 * A two-state button with the default look: the headless root with `variant` and `size` written
 * as data attributes. Its children are the accessible name; give an icon-only toggle an
 * `aria-label`. For an action that runs once per press, use a `Button`.
 *
 * `Toggle.Root` is the headless part, for a toggle without the look props.
 *
 * @example
 * ```tsx
 * <Toggle aria-label="Bold" variant="outline" pressed={bold} onPressedChange={setBold}>
 *   <BoldIcon />
 * </Toggle>
 * ```
 */
export function Toggle({ variant, size, ...props }: ToggleProps) {
  return <ToggleRoot {...mergeProps(toggleAttrs({ variant, size }), props)} />;
}

/** The headless root. Same as `ToggleRoot`. */
Toggle.Root = ToggleRoot;
