"use client";

import {
  RadioGroupIndicator,
  RadioGroupItem as RadioGroupItemPart,
  RadioGroupRoot,
  type RadioGroupIndicatorProps,
  type RadioGroupItemProps as RadioGroupItemPartProps,
  type RadioGroupRootProps,
} from "@kimak/headless-react/radio-group";

/** Props of {@link RadioGroup}: the headless root props. */
export type RadioGroupProps = RadioGroupRootProps;

/**
 * A set of options of which at most one is checked: the headless `role="radiogroup"` root. It is
 * one tab stop, the arrow keys move focus and check the item they land on, and the hidden native
 * radios of its items submit, reset, and validate with a form. Name it with `aria-label`,
 * `aria-labelledby`, or a `FieldLabel`; inside a `Field` it is the field's control.
 *
 * `RadioGroup.Root` is the same root, `RadioGroup.Item` is {@link RadioGroupItem}, and
 * `RadioGroup.Indicator` is the headless indicator for a custom item layout.
 *
 * @example
 * ```tsx
 * <RadioGroup defaultValue="comfortable" name="density">
 *   <RadioGroupItem value="default" id="r1" />
 *   <Label htmlFor="r1">Default</Label>
 *   <RadioGroupItem value="comfortable" id="r2" />
 *   <Label htmlFor="r2">Comfortable</Label>
 * </RadioGroup>
 * ```
 */
export function RadioGroup(props: RadioGroupProps) {
  return <RadioGroupRoot {...props} />;
}

/** Props of {@link RadioGroupItem}: the headless item props, plus props for the indicator. */
export interface RadioGroupItemProps extends RadioGroupItemPartProps {
  /**
   * The mark shown while the item is checked, such as an icon. Leave it empty for the dot the
   * Tailwind recipe draws.
   */
  children?: RadioGroupItemPartProps["children"];
  /** Props forwarded to the indicator `<span>`, such as `forceMount` or a `className`. */
  indicatorProps?: Omit<RadioGroupIndicatorProps, "children">;
}

/**
 * One option of a {@link RadioGroup} in one tag: the `role="radio"` button with its indicator
 * inside, and the hidden native radio after it. Give it an `id` for a `<label for>`, or wrap it
 * in a `<label>`; items have no generated id.
 */
export function RadioGroupItem({ children, indicatorProps, ...props }: RadioGroupItemProps) {
  return (
    <RadioGroupItemPart {...props}>
      <RadioGroupIndicator {...indicatorProps}>{children}</RadioGroupIndicator>
    </RadioGroupItemPart>
  );
}

/** The headless root. Same as `RadioGroupRoot`. */
RadioGroup.Root = RadioGroupRoot;
/** An item with its indicator bundled. Same as `RadioGroupItem`. */
RadioGroup.Item = RadioGroupItem;
/** The headless indicator, for a custom item layout. Same as `RadioGroupIndicator`. */
RadioGroup.Indicator = RadioGroupIndicator;
