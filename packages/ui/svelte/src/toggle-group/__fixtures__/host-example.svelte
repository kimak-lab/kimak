<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "../index.js";

  let {
    groupRef,
    itemRef,
  }: {
    groupRef: (node: HTMLElement | null) => void;
    itemRef: (node: HTMLElement | null) => void;
  } = $props();
</script>

<ToggleGroup aria-label="Text alignment" ref={groupRef} class="group" data-variant="x">
  <ToggleGroupItem value="left" ref={itemRef} class="item">left</ToggleGroupItem>
</ToggleGroup>
