<script lang="ts">
  import { NativeSelect } from "../index.js";

  let country = $state("id");
</script>

<NativeSelect aria-label="Country" bind:value={country}>
  <option value="id">Indonesia</option>
  <option value="jp">Japan</option>
  <option value="nl">Netherlands</option>
</NativeSelect>
<span data-testid="value">{country}</span>
<button type="button" onclick={() => (country = "nl")}>Reset</button>
