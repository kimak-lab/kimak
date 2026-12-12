<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";

  let checked = $state(false);
</script>

<form aria-label="Settings">
  <SwitchRoot aria-label="Wi-Fi" name="wifi" bind:checked>
    <SwitchThumb />
  </SwitchRoot>
</form>
<output>{String(checked)}</output>
<button type="button" onclick={() => (checked = true)}>Turn on from outside</button>
