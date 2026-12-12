<!-- `bind:value` through the sugar, on a variable that starts undefined. -->
<script lang="ts">
  import { Slider } from "../index.js";

  let value = $state<number[] | undefined>(undefined);
</script>

<Slider aria-label="Volume" bind:value />
<output>{value === undefined ? "undefined" : value.join(",")}</output>
<button type="button" onclick={() => (value = [10, 90])}>Make a range</button>
