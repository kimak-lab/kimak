<script lang="ts">
  import type { SheetProps } from "@kimak/core";
  import { Sheet } from "../index.js";

  let {
    withTitle = true,
    forceMount = false,
    ...rootProps
  }: SheetProps & { withTitle?: boolean; forceMount?: boolean } = $props();
</script>

<Sheet.Root {...rootProps}>
  <Sheet.Trigger>Open filters</Sheet.Trigger>
  <Sheet.Portal>
    <Sheet.Overlay {forceMount} />
    <Sheet.Content {forceMount}>
      <Sheet.Header>
        {#if withTitle}
          <Sheet.Title>Filters</Sheet.Title>
        {/if}
        <Sheet.Description>Narrow the results.</Sheet.Description>
      </Sheet.Header>
      <input aria-label="Query" />
      <Sheet.Footer>
        <Sheet.Close>Cancel</Sheet.Close>
        <button type="button">Apply</button>
      </Sheet.Footer>
    </Sheet.Content>
  </Sheet.Portal>
</Sheet.Root>
<button type="button">Outside</button>
