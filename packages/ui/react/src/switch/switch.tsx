"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  SwitchRoot,
  SwitchThumb,
  type SwitchRootProps,
  type SwitchThumbProps,
} from "@kimak/headless-react/switch";
import { switchAttrs, type SwitchSize } from "./switch-attrs.js";

/** Props of {@link Switch}: the headless root props, the look props, and props for the thumb. */
export interface SwitchProps extends SwitchRootProps {
  /**
   * The size of the track and the thumb, written as `data-size`. A `data-size` attribute passed
   * directly wins.
   *
   * @default "md"
   */
  size?: SwitchSize;
  /**
   * Content of the thumb, such as an icon. Leave it empty for a plain round thumb. Use
   * `useSwitch()` inside it to pick an icon per state.
   */
  children?: SwitchRootProps["children"];
  /** Props forwarded to the thumb `<span>`, such as a `className`. */
  thumbProps?: Omit<SwitchThumbProps, "children">;
}

/**
 * A switch in one tag: the `role="switch"` button with its thumb inside, and the hidden native
 * input that submits, resets, and validates with the form. Inside a `Field` it is the field's
 * control: the `FieldLabel` names it and the field's state reaches it.
 *
 * `Switch.Root` and `Switch.Thumb` are the headless parts, for a custom layout.
 *
 * @example
 * ```tsx
 * <Field orientation="horizontal">
 *   <Switch name="wifi" defaultChecked />
 *   <FieldLabel>Wi-Fi</FieldLabel>
 * </Field>
 * ```
 */
export function Switch({ children, size, thumbProps, ...props }: SwitchProps) {
  return (
    <SwitchRoot {...mergeProps(switchAttrs({ size }), props)}>
      <SwitchThumb {...thumbProps}>{children}</SwitchThumb>
    </SwitchRoot>
  );
}

/** The headless root, for a switch with a custom layout. Same as `SwitchRoot`. */
Switch.Root = SwitchRoot;
/** The headless thumb. Same as `SwitchThumb`. */
Switch.Thumb = SwitchThumb;
