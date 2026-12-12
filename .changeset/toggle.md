---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
---

Add Toggle and Toggle Group in React. Toggle Group is the first list component: it sets the roving-focus and per-item-subscription pattern for Radio Group, Tabs, Accordion, menus, and selects. Vue and Svelte follow.

- `@kimak/core` platform: the list-navigation helpers gain what list components need. `getListMove` takes the keyboard event and ignores keys pressed with Alt, Control, or Meta (and Shift unless `allowShift`). `queryListItems` and `findListItem` take `rootSelector` to leave out the items of a nested list. New `getNextListItem` (the element a move lands on) and `getListEntryItem` (the item Tab lands on).

- `@kimak/spec`: `toggleSpec`, `toggleAnatomy` (root), `toggleDataStates` (`on`, `off`), and the look vocabulary `toggleVariants` (`default`, `outline`), `toggleSizes` (`sm`, `md`, `lg`), `toggleAttrs()`. `toggleGroupSpec`, `toggleGroupAnatomy` (root, item), `toggleGroupAttrs()`, `toggleGroupItemAttrs()`, and the type `ToggleGroupItemProps`.
- `@kimak/core`: `createToggleMachine` and `connectToggle`: a native `<button>` with `aria-pressed` and a controllable `pressed`. `createToggleGroupMachine`, `connectToggleGroup`, `selectToggleGroupItemState`, and `getToggleGroupNextValue`. `multiple` (default `false`) lets any number of items be on; the value is a `string[]` either way, and without `multiple` pressing the pressed item turns it off. Items are toggle buttons with `aria-pressed` in both modes. The group is one tab stop with a roving tabindex: Tab lands on the first pressed item, else the first enabled one; the arrow keys (mirrored in RTL, following `orientation`), Home, and End move focus between the enabled items, read from the DOM in order; `loop` wraps.
- `@kimak/headless-react`: `ToggleRoot` and `useToggle()`; `ToggleGroupRoot`, `ToggleGroupItem`, and `useToggleGroup()`. Each item subscribes to its own slice, so pressing an item or moving focus re-renders only the items involved.
- `@kimak/tailwind`: `toggle` recipe in the shadcn/ui look, with `toggleLook()` and `toggleStates()` for other recipes; `toggle-group` recipe that gives the items the Toggle look and joins them along the orientation.
- `@kimak/ui-react`: `Toggle` (`variant`, `size`) and `ToggleGroup` / `ToggleGroupItem`; the group passes `variant` and `size` down to its items, and an item's own props win.
