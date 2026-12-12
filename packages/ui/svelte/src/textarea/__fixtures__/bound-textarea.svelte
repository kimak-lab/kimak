<script lang="ts">
  import { Textarea } from "../index.js";

  let value = $state("hello");
</script>

<Textarea bind:value />
<span data-testid="value">{value}</span>
<button type="button" onclick={() => (value = "reset")}>Reset</button>
