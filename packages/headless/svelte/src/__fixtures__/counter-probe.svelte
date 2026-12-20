<script lang="ts">
  import type { Service } from "@kimak/core";
  import { untrack } from "svelte";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { createCounterMachine, type CounterEvent, type CounterProps } from "./counter-machine.js";

  let {
    count = 0,
    onService,
  }: {
    count?: number;
    onService?: (service: Service<number, CounterProps, CounterEvent>) => void;
  } = $props();

  const service = useMachine(createCounterMachine, () => ({ count }));
  untrack(() => onService)?.(service);
</script>

<button type="button" data-testid="count">{tracked(service).getSnapshot().context}</button>
<span data-testid="prop">{tracked(service).getSnapshot().props.count}</span>
<button type="button" data-testid="increment" onclick={() => service.send({ type: "INCREMENT" })}>
  Increment
</button>
