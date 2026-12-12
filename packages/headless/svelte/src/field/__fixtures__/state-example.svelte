<script lang="ts">
  import { FieldRoot } from "../index.js";
  import StateProbe from "./state-probe.svelte";

  let { invalid = false }: { invalid?: boolean } = $props();
</script>

<FieldRoot {invalid}>
  <StateProbe />
</FieldRoot>
