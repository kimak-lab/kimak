<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";
  import type { SwitchRootProps, SwitchThumbProps } from "../types.js";

  let {
    thumbProps = {},
    ...rootProps
  }: Omit<SwitchRootProps, "children"> & { thumbProps?: SwitchThumbProps } = $props();
</script>

<SwitchRoot aria-label="Wi-Fi" {...rootProps}>
  <SwitchThumb {...thumbProps} />
</SwitchRoot>
