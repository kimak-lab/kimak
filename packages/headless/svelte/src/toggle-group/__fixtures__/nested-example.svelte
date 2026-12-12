<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";
</script>

<ToggleGroupRoot aria-label="Outer">
  <ToggleGroupItem value="a">a</ToggleGroupItem>
  <ToggleGroupRoot aria-label="Inner">
    <ToggleGroupItem value="x">x</ToggleGroupItem>
  </ToggleGroupRoot>
  <ToggleGroupItem value="b">b</ToggleGroupItem>
</ToggleGroupRoot>
