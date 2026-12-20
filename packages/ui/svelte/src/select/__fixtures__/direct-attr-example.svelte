<!-- A trigger whose `data-slot` the consumer sets. -->
<script lang="ts">
  import { Select, SelectTrigger } from "../index.js";
</script>

<Select>
  <SelectTrigger aria-label="Size" data-slot="custom" />
</Select>
