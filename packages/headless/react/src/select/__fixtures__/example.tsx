import type { ReactNode } from "react";
import {
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectRootProps,
  type SelectTriggerProps,
} from "../index.js";

/** The options of {@link Example}, as the `items` prop describes them. */
export const fruitItems = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cranberry", label: "Cranberry" },
  { value: "plum", label: "Plum" },
] as const;

/** Props of {@link Example}. */
export interface ExampleProps extends Omit<SelectRootProps, "children"> {
  /** Keeps the positioner and the content mounted while closed. */
  forceMount?: boolean;
  /** Props of the trigger. */
  triggerProps?: SelectTriggerProps;
  /** The text of the label. Omit it to render none (the trigger is then named by `aria-label`). */
  label?: string | null;
  /** Rendered inside the content after the last item. */
  extra?: ReactNode;
}

/**
 * A labelled select with a placeholder, a chevron slot, and six options: the second is disabled,
 * the fourth and fifth are in a group named "Berries", and a separator sits before the group.
 * A button follows the select, outside it.
 */
export function Example({
  forceMount,
  triggerProps,
  label = "Fruit",
  extra,
  id = "fruit",
  ...rootProps
}: ExampleProps) {
  return (
    <>
      {label === null ? null : <label htmlFor={id}>{label}</label>}
      <SelectRoot id={id} {...rootProps}>
        <SelectTrigger {...triggerProps}>
          <SelectValue placeholder="Pick a fruit" />
          <SelectIcon />
        </SelectTrigger>
        <SelectPortal>
          <SelectPositioner forceMount={forceMount}>
            <SelectContent forceMount={forceMount}>
              <Option value="apple">Apple</Option>
              <Option value="banana" disabled>
                Banana
              </Option>
              <Option value="cherry">Cherry</Option>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Berries</SelectLabel>
                <Option value="blueberry">Blueberry</Option>
                <Option value="cranberry">Cranberry</Option>
              </SelectGroup>
              <Option value="plum">Plum</Option>
              {extra}
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>
      <button type="button">Outside</button>
    </>
  );
}

/** One option with its text and its indicator. */
export function Option({
  value,
  disabled,
  children,
}: {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <SelectItem value={value} disabled={disabled}>
      <SelectItemText>{children}</SelectItemText>
      <SelectItemIndicator />
    </SelectItem>
  );
}

/** The trigger of {@link Example}. */
export const trigger = () =>
  document.querySelector<HTMLElement>('[data-scope="select"][data-slot="trigger"]')!;

/** The hidden input of {@link Example}. */
export const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="select"][data-slot="hiddenInput"]')!;
