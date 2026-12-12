<script lang="ts">
  import type { Service } from "@kimak/core";
  import { untrack } from "svelte";
  import { useSelector } from "../use-selector.svelte.js";
  import type { CounterEvent, CounterProps } from "./counter-machine.js";

  let {
    service,
    index,
    onCompute,
  }: {
    service: Service<number, CounterProps, CounterEvent>;
    index: number;
    onCompute: (index: number) => void;
  } = $props();

  // An item part: it reads only its own slice of the snapshot.
  const getItem = useSelector(
    untrack(() => service),
    (snapshot) => ({ highlighted: snapshot.context === index }),
  );
  const highlighted = $derived.by(() => {
    onCompute(index);
    return getItem().highlighted;
  });
</script>

<li data-testid="item-{index}" data-highlighted={highlighted ? "" : undefined}>Item {index}</li>
