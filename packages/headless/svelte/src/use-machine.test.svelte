<script lang="ts">
  import { createCounterMachine } from "./fixtures/counter-machine";
  import { useMachine } from "./use-machine.svelte";

  let { count = 0 }: { count?: number } = $props();

  const service = useMachine(createCounterMachine, () => ({ count }));
</script>

<button type="button" data-testid="count">{service.getSnapshot().context}</button>
<button type="button" data-testid="increment" onclick={() => service.send({ type: "INCREMENT" })}>
  Increment
</button>
