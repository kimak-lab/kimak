<!--
  @component
  The select root: runs the machine and provides it to `SelectTrigger`, `SelectContent`, and the
  other parts. Renders no element. Supports `bind:value` and `bind:open` next to `onValueChange`
  and `onOpenChange`. Inside a `Field` it is the field's control. The parts are also reachable as
  `Select.Trigger`, `Select.Content`, and so on.

  ```svelte
  <Select name="fruit" items={fruits} bind:value>
    <SelectTrigger aria-label="Fruit">
      <SelectValue placeholder="Pick a fruit" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="apple">Apple</SelectItem>
      <SelectItem value="plum">Plum</SelectItem>
    </SelectContent>
  </Select>
  ```
-->
<script lang="ts">
  import { SelectRoot, type SelectRootProps } from "@kimak/headless-svelte/select";

  let { value = $bindable(), open = $bindable(), children, ...props }: SelectRootProps = $props();
</script>

<SelectRoot bind:value bind:open {...props}>
  {@render children?.()}
</SelectRoot>
