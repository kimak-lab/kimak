<!-- A `<label for>` that names the root through the `id` prop, which is the root's own id. -->
<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";
  import type { SwitchRootProps } from "../types.js";

  let props: Omit<SwitchRootProps, "children"> = $props();
</script>

<label for="wifi">Wi-Fi</label>
<SwitchRoot id="wifi" {...props}>
  <SwitchThumb />
</SwitchRoot>
