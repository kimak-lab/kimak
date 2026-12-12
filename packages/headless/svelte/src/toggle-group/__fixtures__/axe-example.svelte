<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";
  import Example from "./example.svelte";
</script>

<Example defaultValue={["center"]} />
<ToggleGroupRoot aria-label="Formatting" multiple defaultValue={["bold"]}>
  <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
  <ToggleGroupItem value="italic" disabled>Italic</ToggleGroupItem>
</ToggleGroupRoot>
