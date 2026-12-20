<script lang="ts">
  import type { PartRef } from "../../types.js";
  import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from "../index.js";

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

<RadioGroupRoot aria-label="Plan" ref={rootRef} class="plans">
  <RadioGroupItem value="free" aria-label="Free" ref={itemRef} class="item" {onclick}>
    <RadioGroupIndicator class="dot" />
  </RadioGroupItem>
  <RadioGroupItem value="pro" aria-label="Pro" />
</RadioGroupRoot>
