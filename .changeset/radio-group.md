---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/headless-vue": minor
"@kimak/headless-svelte": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Radio Group, in React, Vue, and Svelte: a set of options of which at most one is checked, with a roving tab stop and a hidden native radio per item.

- `@kimak/spec`: `radioGroupSpec`, `radioGroupAnatomy` (`root`, `item`, `indicator`, `hiddenInput`).
- `@kimak/core`: `createRadioGroupMachine`, `connectRadioGroup`, `trackRadioGroup`, `selectRadioGroupItemState`. The arrow keys move focus and check the item they land on in both orientations, Space checks the focused item, and Enter submits the form instead of checking.
- `@kimak/headless-react`, `@kimak/headless-vue`, `@kimak/headless-svelte`: `RadioGroupRoot`, `RadioGroupItem` (renders the hidden input after the button; `hiddenInputProps`), `RadioGroupIndicator`, `useRadioGroup()`, and the `RadioGroup` namespace. The root joins a `Field`, labelled with `aria-labelledby`. Items subscribe to their own slice, so checking or focusing an item re-renders only the items involved.
- `@kimak/tailwind`: `radio-group` recipe: a grid with a small gap, a round bordered item with a dot while checked, focus, invalid, and disabled looks.
- `@kimak/ui-*`: `RadioGroup` and `RadioGroupItem`, which bundles its indicator, so `<RadioGroupItem value="a" id="r1" />` next to a `<Label htmlFor="r1">` works as in shadcn/ui.
