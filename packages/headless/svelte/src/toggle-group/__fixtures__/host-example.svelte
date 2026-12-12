<script lang="ts">
  import type { PartRef } from "../../types.js";
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";

  let {
    rootRef,
    itemRef,
    onclick,
  }: {
    rootRef: PartRef<HTMLDivElement>;
    itemRef: PartRef<HTMLButtonElement>;
    onclick: () => void;
  } = $props();
</script>

<ToggleGroupRoot aria-label="Text alignment" ref={rootRef} class="toolbar">
  <ToggleGroupItem value="left" ref={itemRef} class="item" {onclick}>left</ToggleGroupItem>
</ToggleGroupRoot>
