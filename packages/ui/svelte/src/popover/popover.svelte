<!--
  @component
  The popover root. Owns the open state and renders no element. Supports
  `bind:open` next to `onOpenChange`. Use it with `PopoverTrigger` and
  `PopoverContent`; the parts are also reachable as `Popover.Trigger`,
  `Popover.Content`, and so on.

  ```svelte
  <Popover>
    <PopoverTrigger>Settings</PopoverTrigger>
    <PopoverContent>
      <PopoverTitle>Display</PopoverTitle>
      <PopoverDescription>Pick a density.</PopoverDescription>
      <PopoverClose>Done</PopoverClose>
    </PopoverContent>
  </Popover>
  ```
-->
<script lang="ts">
  import { PopoverRoot, type PopoverRootProps } from "@kimak/headless-svelte";

  let { open = $bindable(), children, ...props }: PopoverRootProps = $props();
</script>

<PopoverRoot bind:open {...props}>
  {@render children?.()}
</PopoverRoot>
