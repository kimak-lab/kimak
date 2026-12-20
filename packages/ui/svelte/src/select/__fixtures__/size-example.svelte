<!-- A trigger with a size. -->
<script lang="ts">
  import { Select, SelectTrigger, type SelectSize } from "../index.js";

  let { size }: { size?: SelectSize } = $props();
</script>

<Select>
  <SelectTrigger aria-label="Size" {size} />
</Select>
