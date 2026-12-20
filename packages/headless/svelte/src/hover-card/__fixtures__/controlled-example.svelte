<script lang="ts">
  import Example from "./example.svelte";

  let { onOpenChange }: { onOpenChange: (open: boolean) => void } = $props();
  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<button type="button" onclick={() => (open = !open)}>Toggle</button>
<Example bind:open {onOpenChange} />
