<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";
  import type { SwitchRootProps } from "../types.js";

  let { withThumb = true, ...props }: Omit<SwitchRootProps, "children"> & { withThumb?: boolean } =
    $props();
</script>

<label>
  <SwitchRoot {...props}>
    {#if withThumb}
      <SwitchThumb />
    {/if}
  </SwitchRoot>
  Wi-Fi
</label>
