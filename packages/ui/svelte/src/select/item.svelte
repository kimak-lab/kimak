<!--
  @component
  One option of the list, with its text and its mark: the headless item with its children wrapped
  in a `SelectItemText`, followed by an empty `SelectItemIndicator`, which the recipe draws as a
  check inside the selected option. A click, Enter, or Space on it selects its `value` and closes
  the list. Compose it onto a link with `as="a" href="…"`.

  ```svelte
  <SelectItem value="apple">Apple</SelectItem>
  ```
-->
<script lang="ts">
  import {
    SelectItem as SelectItemPart,
    SelectItemIndicator,
    SelectItemText,
    type SelectItemProps,
  } from "@kimak/headless-svelte/select";

  let { children, ...props }: SelectItemProps = $props();
</script>

<SelectItemPart {...props}>
  <SelectItemText>{@render children?.()}</SelectItemText>
  <SelectItemIndicator />
</SelectItemPart>
