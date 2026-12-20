<!--
  @component
  The `<span>` that stands for the picture: initials or an icon. It is mounted while the image
  is not loaded (after `delayMs`) and unmounts when the image has loaded.

  ```svelte
  <AvatarFallback delayMs={600}>JD</AvatarFallback>
  ```
-->
<script lang="ts">
  import { trackAvatarFallback } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { useAvatarContext } from "./context.js";
  import type { AvatarFallbackProps } from "./types.js";

  let { children, as = "span", delayMs, ...rest }: AvatarFallbackProps = $props();
  const { getApi, service } = useAvatarContext();
  const merged = $derived(mergeProps(getApi().getFallbackProps(), rest));
  const visible = $derived(getApi().isFallbackVisible({ delayMs }));

  // Runs while this part is mounted, also while it renders nothing, so the wait counts from
  // when it mounted. Reading `delayMs` restarts it when the delay changes. The timer needs no
  // element, so there is no tick to wait for.
  $effect(() => trackAvatarFallback(service, delayMs));
</script>

{#if visible}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
