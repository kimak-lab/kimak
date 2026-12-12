<script lang="ts">
  import Portal from "../portal.svelte";

  let { open = false, container = null }: { open?: boolean; container?: HTMLElement | null } =
    $props();
</script>

<div data-testid="inline">
  <Portal {container}>
    {#if open}
      <div data-testid="first">First</div>
    {/if}
    {#if open}
      <div data-testid="second">Second</div>
    {/if}
  </Portal>
</div>
