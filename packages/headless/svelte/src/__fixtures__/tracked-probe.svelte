<script lang="ts">
  import type { Service } from "@kimak/core";
  import { untrack } from "svelte";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { createCounterMachine, type CounterEvent, type CounterProps } from "./counter-machine.js";

  let {
    follow,
    onCompute,
    onService,
  }: {
    /** Whether the derived reads the machine through `tracked()` or plainly. */
    follow: boolean;
    onCompute?: () => void;
    onService?: (service: Service<number, CounterProps, CounterEvent>) => void;
  } = $props();

  const service = useMachine(createCounterMachine, () => ({ count: 0 }));
  untrack(() => onService)?.(service);
  const shown = untrack(() => follow);
  const count = $derived.by(() => {
    onCompute?.();
    return (shown ? tracked(service) : service).getSnapshot().context;
  });
</script>

<span data-testid="count">{count}</span>
<button type="button" onclick={() => service.send({ type: "INCREMENT" })}>Increment</button>
