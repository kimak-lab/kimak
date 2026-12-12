<script lang="ts">
  import { useMachine } from "../use-machine.svelte.js";
  import { createCounterMachine } from "./counter-machine.js";
  import SelectorItem from "./selector-item.svelte";

  let { onCompute }: { onCompute: (index: number) => void } = $props();

  // The counter plays the highlighted index of a list.
  const service = useMachine(createCounterMachine, () => ({ count: 0 }));
</script>

<ul>
  {#each [0, 1, 2, 3, 4] as index (index)}
    <SelectorItem {service} {index} {onCompute} />
  {/each}
</ul>
<button type="button" onclick={() => service.send({ type: "INCREMENT" })}>Next</button>
