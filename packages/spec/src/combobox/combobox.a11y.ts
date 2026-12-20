import type { KeyBinding } from "../types.js";
import type { ComboboxPart } from "./combobox.anatomy.js";

/**
 * The keys of the combobox (WAI-ARIA editable combobox with list autocomplete). Focus stays in
 * the input the whole time, so every row applies to the input. The highlighted item is conveyed
 * with `aria-activedescendant`.
 */
export const comboboxKeyboard = [
  {
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "input",
    when: "The input has focus.",
    then: "Opens the list when it is closed and highlights the selected item, or the first enabled item when nothing is selected. When the list is open, moves the highlight to the next enabled item, or to the first one when nothing is highlighted. Wraps from the last item to the first unless `loopFocus` is `false`.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "input",
    when: "The input has focus.",
    then: "Opens the list when it is closed and highlights the selected item, or the last enabled item when nothing is selected. When the list is open, moves the highlight to the previous enabled item, or to the last one when nothing is highlighted. Wraps from the first item to the last unless `loopFocus` is `false`.",
    preventDefault: true,
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "input",
    when: "The list is open and an item is highlighted.",
    then: "Chooses the highlighted item, and keeps a surrounding form from submitting. Without a highlighted item Enter does nothing itself, so a form submits as usual.",
    preventDefault: true,
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "input",
    when: "The input has focus and `closeOnEscape` is not `false`, or the list is closed.",
    then: "Closes the list when it is open and, without `multiple`, puts the label of the selected option back into the input. When the list is already closed, clears the text and, without `multiple`, the selection. Inside a dialog, the dialog therefore closes only on the Escape after that.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "input",
    when: "The input has focus and the list is open.",
    then: "Closes the list without choosing anything and lets focus move on to the next tabbable element.",
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "input",
    when: "The input has focus and the list is open.",
    then: "Closes the list without choosing anything and lets focus move on to the previous tabbable element.",
  },
  {
    key: "Backspace",
    code: "Backspace",
    slot: "input",
    when: "The input is empty and `multiple` is set.",
    then: "Removes the last selected value.",
  },
  {
    key: "Character",
    code: "Character",
    slot: "input",
    when: "The input has focus and a printable character is typed.",
    then: "Types the character into the input, reports the new text, and opens the list. The list narrows as the consumer renders the items that match the text.",
  },
] as const satisfies readonly KeyBinding<ComboboxPart>[];

/** What the combobox does for assistive technology. */
export const comboboxAria = [
  'The input is a native text input with `role="combobox"`, `aria-autocomplete="list"`, and `aria-expanded`. `aria-controls` points at the list while it is rendered.',
  "Focus stays in the input. `aria-activedescendant` names the highlighted option while the list is open, so assistive technology reads the option while the user keeps typing. The highlighted option is scrolled into view.",
  "A combobox takes its name from a label: name the input with a `<label for>` pointing at its `id`, a FieldLabel inside a Field, `aria-label`, or `aria-labelledby`. The placeholder is not a name. A click on the label focuses the input and, because the browser forwards it as a click on the input, opens the list while `openOnClick` is on.",
  'The list has `role="listbox"` and needs a name: a Field provides one through its label (`aria-labelledby`), otherwise pass an `aria-label` to the list. With `multiple` it also has `aria-multiselectable`.',
  'Items have `role="option"`. `aria-selected` is `true` on the selected items and `false` on the others. Disabled items have `aria-disabled` and `data-disabled`, are skipped by the arrow keys, and are not chosen.',
  "The trigger and the clear button are not tab stops, because the input already offers the same through the keyboard (Arrow Down, Escape). They are still read by assistive technology and reached by the pointer, so each needs an accessible name: pass an `aria-label`. They never take focus.",
  "Home, End, Arrow Left, and Arrow Right keep their native text-editing behavior and have no key rows: they move the caret inside the text, and the highlight stays where it is.",
  "The component does not filter. It reports the text through `inputValue`, and the consumer renders the items that match it, from a list in memory or from a server. `filtering` tells whether the list was last opened or changed by typing, so the consumer can show every option when the list opens without typing.",
  "While the list holds no items, the empty part is rendered and its text is announced once through the shared polite live region. Render it next to the list, not inside it: a listbox may contain only options and groups.",
  'A group has `role="group"` and is labelled by its label when one is rendered. A separator and the item indicator are `aria-hidden`.',
  "Free text is not a value. When the list closes without a choice, the text goes back to the label of the selected option, or empties when nothing is selected. Emptying the text and leaving the input clears a single selection.",
  "The visible input never has a `name`. The form receives the selected value, or, with `multiple`, one entry per selected value under the same `name`, through visually hidden inputs. They are `aria-hidden` and out of the tab order, and when native validation focuses one of them (`required`), focus moves to the visible input.",
  "With `multiple` the selected values are not shown inside the input, which only holds the search text. Render them yourself, for example as badges next to the control, and name the button that removes one.",
  "`aria-required` and `aria-invalid` mirror `required` and `invalid`. `disabled` is native `disabled`, and `readOnly` is the native `readonly` attribute: the input stays focusable, and the list does not open. Inside a Field the input is also described by the field's description and error (`aria-describedby`).",
  "The list closes when focus leaves the input, however that happens: Tab, a press outside, or a script that moves focus. Focus is what drives the list, so there is no way to keep it open while focus is elsewhere.",
  "There is no `modal`: the page stays interactive and scrollable while the list is open, and a press outside closes the list. The combobox also works inside a modal dialog.",
] as const;
