---
"@kimak/core": patch
"@kimak/spec": patch
---

Fix the first opening of a long Select, Dropdown Menu, Context Menu, or Combobox not scrolling to the item that opened with focus.

- `@kimak/core`: the item that takes focus or the highlight when a list opens (the selected option, or the first or last enabled item) was scrolled into view before the list had been positioned. The recipe limits the height of the content with `max-height: var(--kimak-available-height)`, and that variable only reaches the positioner after the first position was rendered, so until then the content was as tall as all its items and was not a scroll container: nothing scrolled, and nothing scrolled again when the limit arrived. Later openings worked only because the variable of the previous opening was still in the machine's position, so the list started with it. `trackSelect`, `trackDropdownMenu` (the root menu and a submenu opened with the keys, so Context Menu too), and `trackCombobox` now scroll the highlighted item into view once more, when the first position of the opening is written onto the positioner. It happens once per opening, so a later reposition does not fight the user's scrolling, and focus is not moved again. An opening whose position equals the last one scrolls only once, as before.
- `@kimak/core`: Select `getItemProps` throws an `Error` (`[kimak] A select item needs a non-empty value`) for an item whose `value` is the empty string, which means "nothing selected" and could never be selected.
- `@kimak/spec`: the Select `content` text says that the selected option is scrolled into view, the `items` text says that the list is not built from `items` and must be kept in step with the rendered items, and the ARIA notes say that Tab leaves focus on the trigger (the next Tab moves on) and that a press on another control while a `modal` list is open only closes the list.
