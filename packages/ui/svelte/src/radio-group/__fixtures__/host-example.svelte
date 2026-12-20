<script lang="ts">
  import { RadioGroup, RadioGroupItem } from "../index.js";

  let {
    groupRef,
    itemRef,
  }: {
    groupRef: (node: HTMLElement | null) => void;
    itemRef: (node: HTMLElement | null) => void;
  } = $props();
</script>

<RadioGroup aria-label="Density" ref={groupRef} class="group" data-testid="group">
  <RadioGroupItem
    value="default"
    aria-label="Default"
    ref={itemRef}
    class="item"
    indicatorProps={{ class: "dot", forceMount: true }}
  />
</RadioGroup>
