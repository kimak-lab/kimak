<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { createCounterMachine } from "./counter-machine.js";

  let { follow, onRun, onRead }: { follow: boolean; onRun: () => void; onRead: () => void } =
    $props();

  const service = useMachine(createCounterMachine, () => ({ count: 0 }));
  const shown = untrack(() => follow);

  // A document listener that reads the snapshot, as `trackHoverCard` registers for `focusin`.
  onMount(() => {
    const listener = () => {
      onRead();
      void (shown ? tracked(service) : service).getSnapshot();
    };
    document.addEventListener("focusin", listener);
    return () => document.removeEventListener("focusin", listener);
  });

  // Another component's effect: `focus()` fires the listener above inside it.
  $effect(() => {
    onRun();
    document.querySelector<HTMLElement>("input")?.focus();
  });
</script>

<input aria-label="Field" />
<button type="button" onclick={() => service.send({ type: "INCREMENT" })}>Increment</button>
