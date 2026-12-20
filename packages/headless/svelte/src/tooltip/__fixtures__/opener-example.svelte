<script lang="ts">
  import { Tooltip } from "../index.js";
  import Opener from "./opener.svelte";

  let { onRun }: { onRun: () => void } = $props();
</script>

<Tooltip.Root>
  <Tooltip.Trigger>Save</Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner>
      <Tooltip.Content>Save the document</Tooltip.Content>
    </Tooltip.Positioner>
  </Tooltip.Portal>
  <Opener {onRun} />
</Tooltip.Root>
