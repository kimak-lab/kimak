<script lang="ts">
  import { NativeSelect } from "../index.js";

  let countries = $state(["jp"]);
</script>

<NativeSelect aria-label="Countries" multiple bind:value={countries}>
  <option value="id">Indonesia</option>
  <option value="jp">Japan</option>
  <option value="nl">Netherlands</option>
</NativeSelect>
<span data-testid="value">{countries.join(",")}</span>
