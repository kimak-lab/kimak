---
"@kimak/core": patch
"@kimak/headless-vue": patch
---

Fix the text of a Combobox after a form reset, and share the hidden-input directive of the Vue adapter.

- `@kimak/core`: after a form reset, a single combobox whose controlled `value` the parent keeps shows the label of that value, also when the parent controls `inputValue` and writes every request back (a Svelte `bind:inputValue`, or any parent that accepts the text). The text is requested through `onInputValueChange` like any other. The text also follows a label that is learned later (the list rendered after the text was written) for such a parent; text the user is typing, a `defaultInputValue`, and a text the parent set to something else stay as they are.
- `@kimak/headless-vue`: the `vInitialValue` directive that seeds the `value` attribute of a hidden input (Slider, Select, Combobox) lives in one module instead of three copies. No behavior change.
