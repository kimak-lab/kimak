<script lang="ts">
  import Example from "./example.svelte";

  // Starts `undefined`: `bind:open` must still receive every change.
  let open = $state<boolean | undefined>();
</script>

<span data-testid="state">{String(open)}</span>
<Example bind:open openDelay={0} />
