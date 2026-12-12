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

Add Checkbox, the first form control with its own machine, in React, Vue, and Svelte.

- `@kimak/spec`: `checkboxSpec` and `checkboxAnatomy` (root, indicator, hiddenInput), `CheckboxCheckedState` (`boolean | "indeterminate"`, also exported from the headless and ui packages), and `checkboxDataStates` (`checked`, `unchecked`, `indeterminate`).
- `@kimak/core`: `createCheckboxMachine`, `connectCheckbox`, and `trackCheckbox`. The root is a `<button role="checkbox">` with `aria-checked` `true` / `false` / `mixed`; Space toggles, Enter does not, and an indeterminate checkbox becomes checked. The hidden input mirrors the state, so the form submits `value` (default `"on"`) while checked, validates `required`, and restores the initial state on reset. User toggles reach native `change` listeners and React `onChange` on the hidden input; prop and reset changes do not. `readOnly` keeps the checkbox focusable and submitted but ignores the user. Inside a Field it joins through `bindFieldControl`: the root's id is the `id` prop itself (`<Checkbox id="terms" />` renders `id="terms"`), and the field's label points at it; without an `id` the root takes the field's control id.
- `@kimak/headless-react`: `CheckboxRoot` (renders the hidden input after itself; `hiddenInputProps` reaches it), `CheckboxIndicator` (presence part with `forceMount`), and `useCheckbox()`.
- `@kimak/headless-vue`: `CheckboxRoot` (renders the hidden input after itself; `hiddenInputProps` reaches it; `as` sets the host tag; supports `v-model:checked`), `CheckboxIndicator` (presence part with `forceMount`), and `useCheckbox()`.
- `@kimak/headless-svelte`: `CheckboxRoot` (renders the hidden input after itself; `hiddenInputProps` reaches it; `as` sets the host tag; supports `bind:checked`, also on a variable that starts `undefined`), `CheckboxIndicator` (presence part with `forceMount`), and `useCheckbox()`.
- `@kimak/tailwind`: `checkbox` recipe in the shadcn/ui look, with a CSS check and dash drawn in an empty indicator.
- `@kimak/ui-react`: `Checkbox`, the one-tag form; its children replace the drawn mark.
- `@kimak/ui-vue`: `Checkbox`, the one-tag form with `v-model:checked`; its default slot replaces the drawn mark.
- `@kimak/ui-svelte`: `Checkbox`, the one-tag form with `bind:checked`; its children replace the drawn mark.
