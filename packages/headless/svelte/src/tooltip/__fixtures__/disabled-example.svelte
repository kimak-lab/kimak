<script lang="ts">
  import { Tooltip } from "../index.js";

  let { variant }: { variant: "button" | "wrapper" | "aria-disabled" } = $props();
</script>

<Tooltip.Root openDelay={0}>
  {#if variant === "button"}
    <Tooltip.Trigger disabled>Save</Tooltip.Trigger>
  {:else if variant === "wrapper"}
    <Tooltip.Trigger as="span" tabindex={0}>
      <button type="button" disabled>Save</button>
    </Tooltip.Trigger>
  {:else}
    <Tooltip.Trigger aria-disabled="true">Save</Tooltip.Trigger>
  {/if}
  <Tooltip.Portal>
    <Tooltip.Positioner>
      <Tooltip.Content>Nothing to save</Tooltip.Content>
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>
