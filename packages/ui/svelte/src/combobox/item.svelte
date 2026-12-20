<!--
  @component
  One option of the list, with its text and its mark: the headless item with its children wrapped
  in a `ComboboxItemText`, followed by an empty `ComboboxItemIndicator`, which the recipe draws as
  a check inside the selected option. A click on it, or Enter while it is highlighted, chooses its
  `value`. Compose it onto a link with `as="a" href="…"`.

  ```svelte
  <ComboboxItem value="apple">Apple</ComboboxItem>
  ```
-->
<script lang="ts">
  import {
    ComboboxItem as ComboboxItemPart,
    ComboboxItemIndicator,
    ComboboxItemText,
    type ComboboxItemProps as ComboboxItemPartProps,
  } from "@kimak/headless-svelte/combobox";

  /** Props of the sugar `ComboboxItem`: the headless item props. */
  export type ComboboxItemProps = ComboboxItemPartProps;

  let { children, ...props }: ComboboxItemProps = $props();
</script>

<ComboboxItemPart {...props}>
  <ComboboxItemText>{@render children?.()}</ComboboxItemText>
  <ComboboxItemIndicator />
</ComboboxItemPart>
