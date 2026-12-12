<!--
  @component
  Renders its children into `container` (default `document.body`), so an
  overlay escapes ancestors that clip it or create a stacking context. Renders
  nothing on the server and until mounted. The children sit in a
  `display: contents` wrapper that is moved to the target.
-->
<script lang="ts">
  import { onMount } from "svelte";
  import type { PortalProps } from "./types.js";

  let { container = null, children }: PortalProps = $props();

  let mounted = $state(false);
  let host = $state<HTMLDivElement | undefined>();

  onMount(() => {
    mounted = true;
  });

  $effect(() => {
    if (!mounted || !host) return;
    const target = container ?? document.body;
    target.appendChild(host);
    return () => {
      host?.remove();
    };
  });
</script>

{#if mounted}
  <div bind:this={host} style="display: contents">
    {@render children?.()}
  </div>
{/if}
