<!-- `bind:checked` on a variable that starts undefined, so the switch starts from its own default. -->
<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";

  let checked = $state<boolean | undefined>(undefined);
</script>

<SwitchRoot aria-label="Wi-Fi" bind:checked>
  <SwitchThumb />
</SwitchRoot>
<output>{String(checked)}</output>
