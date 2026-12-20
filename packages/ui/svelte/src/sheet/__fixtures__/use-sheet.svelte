<script lang="ts">
  import { Sheet } from "../index.js";
  import Confirm from "./confirm.svelte";
</script>

<Sheet>
  <Sheet.Trigger>Open filters</Sheet.Trigger>
  <Sheet.Content showCloseButton={false} aria-label="Apply">
    <Confirm />
  </Sheet.Content>
</Sheet>
