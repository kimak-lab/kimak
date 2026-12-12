<!-- `bind:pressed` through the sugar, on a variable that starts undefined. -->
<script lang="ts">
  import { Toggle } from "../index.js";

  let pressed = $state<boolean | undefined>(undefined);
</script>

<Toggle aria-label="Bold" bind:pressed>B</Toggle>
<output>{String(pressed)}</output>
<button type="button" onclick={() => (pressed = false)}>Release</button>
