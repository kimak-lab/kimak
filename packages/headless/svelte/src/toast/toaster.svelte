<!--
  @component
  The region that shows the toasts of a toaster: a labelled `<div role="region">` moved into
  `container` (a direct child of `body` by default), with one toast per toast the toaster shows.
  Other attributes, `as`, and `ref` go to the viewport.

  While it is mounted it runs the toaster's effects: the lifetimes, pausing, the shortcut, Escape,
  and focus hand-off. Render it once per toaster, anywhere in the tree. Toasts created before it
  mounted appear when it does. It renders nothing on the server.

  The `children` snippet renders the content of one toast, `{#snippet children(toast)}`, and must
  contain exactly one `ToastRoot`. Without it each toast renders its title, description, action,
  and close button, as it has them. Each toast is its own component that follows its own toast
  only, so the snippet's reads of `toast` update for the toast that changed and for no other. The
  list follows the ids: it does not re-render when a toast changes.

  Passing another `toaster` makes the region follow it: the toasts of the old one are dropped
  from the page without being removed from its store, and the old toaster stops being tracked.

  ```svelte
  <Toaster {toaster}>
    {#snippet children(toast)}
      <ToastRoot>
        <ToastTitle>{toast.meta?.emoji} {toast.title}</ToastTitle>
        <ToastClose />
      </ToastRoot>
    {/snippet}
  </Toaster>
  ```
-->
<script lang="ts">
  import { connectToaster, selectToastIds, trackToaster } from "@kimak/core";
  import { onMount, untrack } from "svelte";
  import type { Attachment } from "svelte/attachments";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { provideToastRegion } from "./context.js";
  import ToastItem from "./toast-item.svelte";
  import type { ToasterProps } from "./types.js";
  import { useToasterSelector, useToasterSnapshot } from "./use-toaster-snapshot.svelte.js";

  let { toaster, container = null, as = "div", children, ...rest }: ToasterProps = $props();

  // Like the shared portal, the viewport renders after mount, so the server renders nothing and
  // the first client render matches it.
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });

  // Not the shared `Portal`: it moves a `display: contents` wrapper into the target, and a modal
  // layer that opens marks that wrapper `inert` and `aria-hidden`, because only an element with
  // `aria-live` is left alone and the wrapper has none. The viewport would go with it. Moving
  // the viewport itself leaves it a direct child of the target, where `aria-live="off"` keeps
  // it out of every modal layer's reach.
  const portal =
    (target: HTMLElement | null): Attachment<HTMLElement> =>
    (node) => {
      (target ?? node.ownerDocument.body).appendChild(node);
      return () => node.remove();
    };

  const getSnapshot = useToasterSnapshot(() => toaster);
  // The list follows the ids only: it does not re-derive when a toast changes.
  const getIds = useToasterSelector(getSnapshot, selectToastIds);
  provideToastRegion({ getToaster: () => toaster, getSnapshot });

  const viewportProps = $derived(
    mergeProps(connectToaster(toaster, normalizeProps).getViewportProps(), rest),
  );

  // Timers and listeners belong to the mounted region, and a new toaster restarts them. No
  // `tick()` before it: core reads the viewport and the toasts from `service.refs` when an event
  // arrives, never when the effect starts, so it does not matter that the portal and the
  // attachments come after this effect. `untrack` keeps a read inside core from becoming a
  // dependency of the effect.
  $effect(() => {
    const current = toaster;
    return untrack(() => trackToaster(current));
  });
</script>

{#if mounted}
  <svelte:element this={as} {...viewportProps} {@attach portal(container)}>
    <!-- Items are keyed by id, and ids repeat between toasters: a new toaster rebuilds them. -->
    {#key toaster}
      {#each getIds() as id (id)}
        <ToastItem {id} {children} />
      {/each}
    {/key}
  </svelte:element>
{/if}
