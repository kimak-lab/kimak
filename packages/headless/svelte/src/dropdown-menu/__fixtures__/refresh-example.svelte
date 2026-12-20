<!-- The example menu with a last item that keeps the menu open. -->
<script lang="ts">
  import { DropdownMenuItem } from "../index.js";
  import Example from "./example.svelte";

  let { onclick }: { onclick: () => void } = $props();
</script>

{#snippet extra()}
  <DropdownMenuItem closeOnSelect={false} {onclick}>Refresh</DropdownMenuItem>
{/snippet}

<Example {extra} />
