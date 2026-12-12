<script lang="ts">
  import { Switch } from "../index.js";

  let checked = $state<boolean | undefined>(undefined);
</script>

<Switch aria-label="Wi-Fi" bind:checked />
<output>{String(checked)}</output>
<button type="button" onclick={() => (checked = false)}>Turn off</button>
