<!-- Two selects, to check that generated ids differ per root. -->
<script lang="ts">
  import { SelectRoot, SelectTrigger } from "../index.js";
</script>

<SelectRoot>
  <SelectTrigger aria-label="First" />
</SelectRoot>
<SelectRoot>
  <SelectTrigger aria-label="Second" />
</SelectRoot>
