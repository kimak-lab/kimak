<script lang="ts">
  import { Tooltip } from "../index.js";
  import type { TooltipRootProps } from "../types.js";

  let {
    label = "Save",
    text = "Save the document",
    forceMount = false,
    withArrow = false,
    open = $bindable(),
    ...rootProps
  }: Omit<TooltipRootProps, "children"> & {
    label?: string;
    text?: string;
    forceMount?: boolean;
    withArrow?: boolean;
  } = $props();
</script>

<Tooltip.Root bind:open {...rootProps}>
  <Tooltip.Trigger>{label}</Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner {forceMount}>
      <Tooltip.Content {forceMount}>
        {text}
        {#if withArrow}
          <Tooltip.Arrow />
        {/if}
      </Tooltip.Content>
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>
<button type="button">Outside</button>
