<script lang="ts">
  import { ToggleRoot } from "../index.js";

  let pressed = $state(false);
</script>

<ToggleRoot aria-label="Bold" bind:pressed>B</ToggleRoot>
<output>{String(pressed)}</output>
<button type="button" onclick={() => (pressed = true)}>Press from outside</button>
