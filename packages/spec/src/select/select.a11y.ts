import type { KeyBinding } from "../types.js";
import type { SelectPart } from "./select.anatomy.js";

/**
 * The keys of the select (WAI-ARIA select-only combobox pattern). Focus is real DOM focus that
 * moves between the items. The rows of `content` apply to whichever item has focus, or to the
 * content itself while no item is highlighted.
 */
export const selectKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the list and highlights the selected item, or the first enabled item when nothing is selected. Closes the list when it is open.",
    preventDefault: true,
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "The trigger has focus and no typeahead search is in progress.",
    then: "Opens the list and highlights the selected item, or the first enabled item when nothing is selected. Closes the list when it is open. While a typeahead search is in progress Space is part of the search.",
    preventDefault: true,
  },
  {
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the list and highlights the selected item, or the first enabled item when nothing is selected. When the list is open, moves focus to that item.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the list and highlights the selected item, or the last enabled item when nothing is selected. When the list is open, moves focus to that item.",
    preventDefault: true,
  },
  {
    key: "Character",
    code: "Character",
    slot: "trigger",
    when: "The trigger has focus, the list is closed, and the labels of the options are known through `items`.",
    then: "Selects the next option whose label starts with what was typed, without opening the list. Characters typed in quick succession extend the search.",
  },
  {
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "content",
    when: "An item or the content has focus.",
    then: "Moves the highlight to the next enabled item, or to the first one when nothing is highlighted. Stops at the last item unless `loopFocus` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "content",
    when: "An item or the content has focus.",
    then: "Moves the highlight to the previous enabled item, or to the last one when nothing is highlighted. Stops at the first item unless `loopFocus` is true.",
    preventDefault: true,
  },
  {
    key: "Home",
    code: "Home",
    slot: "content",
    when: "An item or the content has focus.",
    then: "Moves the highlight to the first enabled item.",
    preventDefault: true,
  },
  {
    key: "End",
    code: "End",
    slot: "content",
    when: "An item or the content has focus.",
    then: "Moves the highlight to the last enabled item.",
    preventDefault: true,
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "content",
    when: "An item has focus.",
    then: "Selects the highlighted item and closes the list.",
    preventDefault: true,
  },
  {
    key: "Space",
    code: "Space",
    slot: "content",
    when: "An item has focus and no typeahead search is in progress.",
    then: "Selects the highlighted item and closes the list. While a typeahead search is in progress Space is part of the search.",
    preventDefault: true,
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "content",
    when: "The list is open and `closeOnEscape` is not `false`.",
    then: "Closes the list without changing the value and returns focus to the trigger.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "content",
    when: "An item or the content has focus.",
    then: "Closes the list without changing the value and returns focus to the trigger.",
    preventDefault: true,
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "content",
    when: "An item or the content has focus.",
    then: "Closes the list without changing the value and returns focus to the trigger.",
    preventDefault: true,
  },
  {
    key: "Character",
    code: "Character",
    slot: "content",
    when: "An item or the content has focus and a printable character is typed.",
    then: "Moves the highlight to the next enabled item whose text starts with what was typed. Characters typed in quick succession extend the search.",
  },
] as const satisfies readonly KeyBinding<SelectPart>[];

/** What the select does for assistive technology. */
export const selectAria = [
  'The trigger is a native button with `role="combobox"` and `aria-haspopup="listbox"`. `aria-expanded` reflects the open state, and `aria-controls` points at the content while it is rendered.',
  "A combobox takes its name from a label, not from its content: name the select with a `<label for>` pointing at its `id` (the trigger carries it), a FieldLabel inside a Field, `aria-label`, or `aria-labelledby`. The text inside the trigger is the combobox value, which assistive technology announces as the selected option. A click on the label focuses the trigger and does not open the list, as it does for a native select.",
  'The content has `role="listbox"`. It is labelled by the select\'s label when a Field provides one, otherwise by the trigger.',
  "Focus is real DOM focus that moves between the items; the list does not use `aria-activedescendant`. The highlighted item is the one that has focus, and it carries `data-highlighted`.",
  "Opening the list puts focus on the selected item, whether it is opened by the pointer or the keyboard. With nothing selected, the keyboard puts focus on the first or last enabled item, and the pointer puts focus on the content with nothing highlighted.",
  'Items have `role="option"`. `aria-selected` is `true` on the selected item and `false` on the others. Disabled items have `aria-disabled` and `data-disabled`, are skipped by the arrow keys and typeahead, and are not selected.',
  'A group has `role="group"` and is labelled by its label when one is rendered. A separator and the item indicator are `aria-hidden`: a listbox may contain only options and groups, so a separator is decoration.',
  "`aria-required`, `aria-readonly`, and `aria-invalid` mirror `required`, `readOnly`, and `invalid`. `disabled` is native `disabled`. Inside a Field the trigger is also described by the field's description and error (`aria-describedby`).",
  "The hidden input is `aria-hidden` and out of the tab order. When native validation focuses it, focus moves to the trigger.",
  "With `modal` set, the page cannot scroll and everything outside the list is made inert, so assistive technology and the pointer reach the list only. While the list is open, a press on another control only closes the list and does not activate that control. Without it the page stays interactive and a press outside closes the list.",
  "Closing the list, by selecting an item, Escape, Tab, or a press outside, returns focus to the trigger. Escape and Tab leave the value unchanged. Tab therefore does not move focus on: focus lands on the trigger, and the next Tab moves on from there.",
] as const;
