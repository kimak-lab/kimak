<script lang="ts">
  import type { PopoverProps } from "@kimak/core";
  import { Popover } from "../index.js";

  let {
    withTitle = true,
    forceMount = false,
    ...rootProps
  }: PopoverProps & { withTitle?: boolean; forceMount?: boolean } = $props();
</script>

<Popover.Root {...rootProps}>
  <Popover.Trigger>Settings</Popover.Trigger>
  <Popover.Positioner {forceMount}>
    <Popover.Content {forceMount}>
      {#if withTitle}
        <Popover.Title>Display</Popover.Title>
      {/if}
      <Popover.Description>Pick a density.</Popover.Description>
      <button type="button">Compact</button>
      <Popover.Close>Done</Popover.Close>
    </Popover.Content>
  </Popover.Positioner>
</Popover.Root>
<button type="button">Outside</button>
