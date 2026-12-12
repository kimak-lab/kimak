<!-- `bind:pressed` on a variable that starts undefined, so the toggle starts from its own default. -->
<script lang="ts">
  import { ToggleRoot } from "../index.js";

  let pressed = $state<boolean | undefined>(undefined);
</script>

<ToggleRoot aria-label="Bold" bind:pressed>B</ToggleRoot>
<output>{String(pressed)}</output>
