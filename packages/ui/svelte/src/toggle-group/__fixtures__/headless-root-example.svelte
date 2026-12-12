<!-- The sugar item inside the headless root: no group look, only its own. -->
<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";
</script>

<ToggleGroupRoot aria-label="Text alignment">
  <ToggleGroupItem value="left">left</ToggleGroupItem>
  <ToggleGroupItem value="right" variant="outline">right</ToggleGroupItem>
</ToggleGroupRoot>
