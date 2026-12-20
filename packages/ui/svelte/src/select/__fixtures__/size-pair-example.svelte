<!-- A trigger without a size, and one with a size and a `data-size` attribute of its own. -->
<script lang="ts">
  import { Select, SelectTrigger } from "../index.js";
</script>

<Select>
  <SelectTrigger aria-label="One" />
</Select>
<Select>
  <SelectTrigger aria-label="Two" size="sm" data-size="md" />
</Select>
