import type { ReactNode } from "react";
import {
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
  type ComboboxInputProps,
  type ComboboxItemFilter,
  type ComboboxRootProps,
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
export interface ExampleProps extends Omit<ComboboxRootProps, "children"> {
  /** Keeps the positioner, the content, and the empty part mounted while closed. */
  forceMount?: boolean;
  /** Props of the visible input. */
  inputProps?: ComboboxInputProps;
  /** The text of the label. Omit it to render none (the input is then named by `aria-label`). */
  label?: string | null;
  /**
   * `"items"` renders the options through the item renderer of the list (they narrow as the user
   * types); `"elements"` renders fixed elements, a group, and a separator, which the consumer
   * would have to filter.
   *
   * @default "items"
   */
  layout?: "items" | "elements";
  /** The `filter` of the list, with the item renderer. */
  filter?: ComboboxItemFilter | null;
  /** Rendered inside the content after the list. */
  extra?: ReactNode;
  /** Renders no clear button. */
  noClear?: boolean;
}

/**
 * A labelled combobox with a clear button, a trigger, and the six fruit options: the second is
 * disabled. With the `elements` layout the fourth and fifth are in a group named "Berries" and a
 * separator sits before the group. An empty message sits before the list. A button follows the
 * combobox, outside it.
 */
export function Example({
  forceMount,
  inputProps,
  label = "Fruit",
  layout = "items",
  filter,
  extra,
  noClear,
  id = "fruit",
  items = fruitItems,
  ...rootProps
}: ExampleProps) {
  return (
    <>
      {label === null ? null : <label htmlFor={id}>{label}</label>}
      <ComboboxRoot id={id} items={items} {...rootProps}>
        <ComboboxControl>
          <ComboboxInput placeholder="Search fruit" {...inputProps} />
          {noClear ? null : <ComboboxClear aria-label="Clear" />}
          <ComboboxTrigger aria-label="Show options" />
        </ComboboxControl>
        <ComboboxPortal>
          <ComboboxPositioner forceMount={forceMount}>
            <ComboboxContent forceMount={forceMount}>
              <ComboboxEmpty forceMount={forceMount}>No results</ComboboxEmpty>
              {layout === "items" ? (
                <ComboboxList aria-label="Fruits" filter={filter}>
                  {(item) => (
                    <Option key={item.value} value={item.value} disabled={item.disabled}>
                      {item.label}
                    </Option>
                  )}
                </ComboboxList>
              ) : (
                <ComboboxList aria-label="Fruits">
                  <Option value="apple">Apple</Option>
                  <Option value="banana" disabled>
                    Banana
                  </Option>
                  <Option value="cherry">Cherry</Option>
                  <ComboboxSeparator />
                  <ComboboxGroup>
                    <ComboboxLabel>Berries</ComboboxLabel>
                    <Option value="blueberry">Blueberry</Option>
                    <Option value="cranberry">Cranberry</Option>
                  </ComboboxGroup>
                  <Option value="plum">Plum</Option>
                </ComboboxList>
              )}
              {extra}
            </ComboboxContent>
          </ComboboxPositioner>
        </ComboboxPortal>
      </ComboboxRoot>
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
    <ComboboxItem value={value} disabled={disabled}>
      <ComboboxItemText>{children}</ComboboxItemText>
      <ComboboxItemIndicator />
    </ComboboxItem>
  );
}

/** The visible input of {@link Example}. */
export const input = () =>
  document.querySelector<HTMLInputElement>('[data-scope="combobox"][data-slot="input"]')!;

/** The main hidden input of {@link Example}. */
export const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="combobox"][data-slot="hiddenInput"]')!;

/** Every hidden input of {@link Example}, the main one first. */
export const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scope="combobox"][data-slot="hiddenInput"]',
  ),
];
