"use client";

import {
  CheckboxIndicator,
  CheckboxRoot,
  type CheckboxIndicatorProps,
  type CheckboxRootProps,
} from "@kimak/headless-react/checkbox";

/** Props of {@link Checkbox}: the headless root props, plus props for the indicator. */
export interface CheckboxProps extends CheckboxRootProps {
  /**
   * The mark shown while checked or indeterminate, such as an icon. Leave it empty for the
   * check and the dash the Tailwind recipe draws. Use `useCheckbox()` inside it to pick an icon
   * per state.
   */
  children?: CheckboxRootProps["children"];
  /** Props forwarded to the indicator `<span>`, such as `forceMount` or a `className`. */
  indicatorProps?: Omit<CheckboxIndicatorProps, "children">;
}

/**
 * A checkbox in one tag: the `role="checkbox"` button with its indicator inside, and the hidden
 * native input that submits, resets, and validates with the form. Inside a `Field` it is the
 * field's control: the `FieldLabel` names it and the field's state reaches it.
 *
 * `Checkbox.Root` and `Checkbox.Indicator` are the headless parts, for a custom layout.
 *
 * @example
 * ```tsx
 * <Field orientation="horizontal">
 *   <Checkbox name="terms" required />
 *   <FieldLabel>Accept the terms</FieldLabel>
 * </Field>
 * ```
 */
export function Checkbox({ children, indicatorProps, ...props }: CheckboxProps) {
  return (
    <CheckboxRoot {...props}>
      <CheckboxIndicator {...indicatorProps}>{children}</CheckboxIndicator>
    </CheckboxRoot>
  );
}

/** The headless root, for a checkbox with a custom layout. Same as `CheckboxRoot`. */
Checkbox.Root = CheckboxRoot;
/** The headless indicator. Same as `CheckboxIndicator`. */
Checkbox.Indicator = CheckboxIndicator;
