<script lang="ts">
  import { Input } from "../index.js";

  let value = $state("hello");
</script>

<Input bind:value />
<span data-testid="value">{value}</span>
<button type="button" onclick={() => (value = "reset")}>Reset</button>
