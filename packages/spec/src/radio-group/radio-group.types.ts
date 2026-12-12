import type { CommonProps, Orientation } from "../types.js";
import type { RadioGroupPart } from "./radio-group.anatomy.js";

/**
 * The props of a radio group: a set of `role="radio"` buttons of which at most one is checked.
 * Each item submits with a form like a native radio, through a visually hidden native radio that
 * mirrors its state.
 *
 * The value is the checked item's value, a `string`. The empty string `""` means that no item is
 * checked, as `RadioNodeList.value` reports for native radios, so item values must not be empty.
 */
export interface RadioGroupProps extends CommonProps {
  /**
   * Overrides the generated root id (`ids.root`), which is the `id` prop by default. Inside a
   * Field the root keeps an `id` or `ids.root` you set; with neither, it takes the field's
   * control id. Items have no generated id.
   */
  ids?: Partial<Record<Extract<RadioGroupPart, "root">, string>>;
  /**
   * Controlled value of the checked item. Pair with `onValueChange`. Pass `""` to check no item.
   */
  value?: string;
  /**
   * Initial value of the checked item when uncontrolled. `""` checks no item.
   * @default ""
   */
  defaultValue?: string;
  /**
   * The name every hidden input is submitted under. Without it the group submits nothing.
   */
  name?: string;
  /** Associates the hidden inputs with a form by id, for a group rendered outside the form. */
  form?: string;
  /**
   * Requires an item to be checked before the form submits (native constraint validation).
   * Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  required?: boolean;
  /**
   * Disables every item: they are natively disabled, leave the tab order, ignore the pointer and
   * the keyboard, and their hidden inputs are left out of the form. Inside a Field it is
   * inherited from the field unless set here.
   * @default false
   */
  disabled?: boolean;
  /**
   * Keeps the items focusable, and the value submitted, but stops the user from changing it:
   * clicks, Space, the arrow keys, and label clicks do not check an item. The arrow keys still
   * move focus. `value`, `setValue`, and a form reset still change it. Inside a Field it is
   * inherited from the field unless set here.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Marks the group and its items as invalid (`aria-invalid`, `data-invalid`). Inside a Field it
   * is inherited from the field unless set here.
   * @default false
   */
  invalid?: boolean;
  /**
   * The direction the items are laid out in, written as `aria-orientation` and
   * `data-orientation`. It does not change the keys: every arrow key moves through the items in
   * both orientations, as on native radios.
   * @default "vertical"
   */
  orientation?: Orientation;
  /**
   * Whether the arrow keys wrap from the last item to the first and from the first to the last.
   * @default true
   */
  loop?: boolean;
}

/** The event callbacks of a radio group. */
export interface RadioGroupEvents {
  /**
   * Fired with the value of the item to check when the group requests a change: on a user
   * check, on `setValue`, and on a form reset that changes the value. `""` means no item.
   */
  onValueChange?: (value: string) => void;
}

/** The props of one radio group item. */
export interface RadioGroupItemProps {
  /**
   * The value the group takes when this item is checked, and the value its hidden input
   * submits. Unique within the group, and not empty.
   */
  value: string;
  /**
   * Disables this item: it is natively disabled, the arrow keys skip it, and its hidden input is
   * left out of the form.
   * @default false
   */
  disabled?: boolean;
}
