<!-- A form that records what it would submit. -->
<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";
  import type { SwitchRootProps } from "../types.js";

  let props: Omit<SwitchRootProps, "children"> = $props();
</script>

<form aria-label="Settings">
  <SwitchRoot aria-label="Wi-Fi" name="wifi" {...props}>
    <SwitchThumb />
  </SwitchRoot>
  <button type="reset">Reset</button>
</form>
