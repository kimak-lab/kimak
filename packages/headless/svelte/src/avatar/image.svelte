<!--
  @component
  The avatar's `<img>`. Rendered as soon as it has a `src`, so the browser loads it and
  server-rendered HTML contains it; it has the `hidden` attribute until it has loaded, and keeps
  it when loading fails. Without a `src` it renders nothing and the fallback shows. It reports
  its loading status to the root, also for an image that finished before the component hydrated.
  The consumer's `onload` and `onerror` handlers still run.

  ```svelte
  <AvatarImage src="/jane.png" alt="Jane Doe" />
  ```
-->
<script lang="ts">
  import { hasAvatarSource, trackAvatarImage } from "@kimak/core";
  import { tick } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { useAvatarContext } from "./context.js";
  import type { AvatarImageProps } from "./types.js";

  let { as = "img", src, alt, ...rest }: AvatarImageProps = $props();
  const { getApi, service } = useAvatarContext();
  const merged = $derived(mergeProps(getApi().getImageProps({ src }), { alt }, rest));

  // Runs while the part is mounted, also while it renders nothing, so the status goes back to
  // `idle` when `src` is removed. Reading `src` here restarts it when `src` changes: the cleanup
  // drops the listeners of the previous picture. The image's attachment is not guaranteed to
  // have run before this effect, so wait a tick before `trackAvatarImage` reads `service.refs`.
  $effect(() => {
    const current = src;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackAvatarImage(service, current);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

{#if hasAvatarSource(src)}
  <svelte:element this={as} {...merged} />
{/if}
