import { dropdownMenuKeyboard } from "../dropdown-menu/dropdown-menu.a11y.js";
import type { KeyBinding } from "../types.js";
import type { ContextMenuPart } from "./context-menu.anatomy.js";

/** What a menu without a trigger returns focus to, in the words of the rows that say it. */
const OPENER = "the element that had focus before the menu opened";

/**
 * Keys the context menu handles. They are the dropdown menu's rows for the content, the sub
 * trigger, and the sub content: the area has no row, because the context menu key and
 * Shift+F10 reach it as the browser's `contextmenu` event and not as a key press it handles.
 * Where the menu returned focus to its trigger, it returns it to the element that had focus
 * before the menu opened.
 */
export const contextMenuKeyboard: readonly KeyBinding<ContextMenuPart>[] =
  dropdownMenuKeyboard.flatMap((binding) =>
    binding.slot === "trigger"
      ? []
      : [
          {
            ...binding,
            then: binding.then.replace(
              "returns focus to the trigger",
              `returns focus to ${OPENER}`,
            ),
          },
        ],
  );

/** What the context menu does for assistive technology. */
export const contextMenuAria = [
  "The area has no ARIA attributes. It carries `data-state` and, while disabled, `data-disabled`.",
  "The menu opens from a `contextmenu` event: a right click, the context menu key, or Shift+F10 on an element inside the area, and on a touch screen a long press. The browser sends the same event for all of them, so the area has no key handler of its own. A `contextmenu` event from the keyboard has no pointer position, so the menu opens at the center of the area, or at the center of the focused element inside it.",
  'The content has `role="menu"` and `aria-orientation="vertical"`. Unlike a dropdown menu it has no trigger to be labelled by: give it an `aria-label` or an `aria-labelledby`. A submenu is labelled by its sub trigger.',
  "Focus is real DOM focus that moves between the items; the menu does not use `aria-activedescendant`. The highlighted item is the one that has focus, and it carries `data-highlighted`.",
  "When the menu opens, the content takes focus and nothing is highlighted, whether it was opened with the pointer or the keyboard. The arrow keys and typeahead then move the highlight.",
  'Items have `role="menuitem"`, checkbox items `menuitemcheckbox`, and radio items `menuitemradio`. Disabled items have `aria-disabled` and `data-disabled`, are skipped by the arrow keys and typeahead, and are not activated.',
  'Checkbox items and radio items are controlled: they have `aria-checked` and report the next state through `onCheckedChange` and `onValueChange`, and the parent decides what to show. An indeterminate checkbox item has `aria-checked="mixed"`.',
  'A sub trigger is a menu item with `aria-haspopup="menu"`. `aria-expanded` reflects whether its submenu is open, and the submenu is labelled by it.',
  'A group has `role="group"` and is labelled by its label when one is rendered. A separator has `role="separator"`. The indicator has `aria-hidden`.',
  "With `modal` set, the page cannot scroll and everything outside the menu is made inert, so assistive technology and the pointer reach the menu only. The area itself is inert while the menu is open, so a press on it only closes the menu; without `modal` the page stays interactive and the press also reaches what was pressed. A right click on the area moves the menu in both modes.",
  "Closing the menu returns focus to the element that had focus before it opened, because the area is not focusable. Activating an item that has `closeOnSelect` closes the menu and every submenu with it.",
  "Do not put anything in the menu that a keyboard user cannot also reach another way: a context menu is a shortcut to actions, and the same actions should be available in the page.",
] as const;
