<!-- A form that records what it would submit. -->
<script lang="ts">
  import type { SliderRootProps } from "../types.js";
  import Example from "./example.svelte";

  let props: Omit<SliderRootProps, "children"> = $props();
</script>

<form aria-label="Settings">
  <Example name="volume" {...props} />
  <button type="reset">Reset</button>
</form>
