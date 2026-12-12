<!--
  @component
  Renders its children into `container` (default `document.body`), so an
  overlay escapes ancestors that clip it or create a stacking context. Renders
  nothing on the server and until mounted. The children sit in a
  `display: contents` wrapper that is in the target only while it has content:
  a closed overlay leaves nothing behind in the document.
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

  /**
   * Whether `node` holds an element or visible text. What Svelte leaves behind while the parts
   * inside are unmounted does not count: empty anchors, and the white space between two parts.
   */
  function hasContent(node: HTMLElement): boolean {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.ELEMENT_NODE) return true;
      if (child.nodeType === Node.TEXT_NODE && child.textContent?.trim()) return true;
    }
    return false;
  }

  $effect(() => {
    if (!mounted || !host) return;
    const node = host;
    const target = container ?? document.body;

    // The wrapper joins the target when its first child appears and leaves it with its last
    // one. An empty wrapper that stayed in the target would be made inert by a modal layer that
    // opens around it, together with the overlay that renders into it later (a popover inside a
    // dialog). Svelte keeps rendering into the wrapper while it is detached.
    const sync = () => {
      if (!hasContent(node)) node.remove();
      else if (node.parentNode !== target) target.appendChild(node);
    };
    const observer = new MutationObserver(sync);
    observer.observe(node, { childList: true });
    sync();

    return () => {
      observer.disconnect();
      node.remove();
    };
  });
</script>

{#if mounted}
  <div bind:this={host} style="display: contents">
    {@render children?.()}
  </div>
{/if}
