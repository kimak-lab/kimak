<!--
  @component
  The `role="region"` `<div>` that is shown while its item is open. Mounted while open, with
  `forceMount` (then `hidden` while closed), and until its exit animation finishes; `data-state`
  switches to `closed` when the exit starts. While it is mounted it carries its natural size in
  `--kimak-accordion-content-height` and `--kimak-accordion-content-width`, so CSS can animate to
  and from it. Content that is open on the first render does not animate in. Put the padding in an
  `AccordionBody`: the content animates its height to zero.

  It updates only when its own item's slice of the accordion changes.
-->
<script lang="ts">
  import {
    accordionContentVars,
    connectAccordion,
    selectAccordionItemState,
    trackCollapsibleContent,
  } from "@kimak/core";
  import { tick, untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useAccordionContext, useAccordionItemContext } from "./context.js";
  import type { AccordionContentProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: AccordionContentProps = $props();
  const { service } = useAccordionContext();
  const item = useAccordionItemContext();
  const getItemState = useSelector(service, (snapshot) =>
    selectAccordionItemState(snapshot, item.value),
  );
  const presence = usePresence(() => ({ present: getItemState().open, forceMount }));

  // See the item: the slice, the part's own props, and the consumer's props are all it reads.
  const merged = $derived.by(() => {
    getItemState();
    const contentProps = { value: item.value, disabled: item.disabled, forceMount };
    const partProps = untrack(() =>
      connectAccordion(service, normalizeProps).getContentProps(contentProps),
    );
    return mergeProps(partProps, { ref: presence.ref }, rest);
  });

  // Content that is open on its first render does not play its opening animation. That ends with
  // the first change of the open state: later mounts (reopening) must animate. Plain variables:
  // the mount effect reads them once, when it starts, and must not depend on them.
  const initialOpen = untrack(() => getItemState().open);
  let changed = false;
  $effect(() => {
    if (getItemState().open !== initialOpen) changed = true;
  });

  // While mounted, not only while open: the closing animation still needs the variables. The
  // effect watches `data-state` itself, so a change of the open state does not restart it.
  // Declared after the effect above, which runs first in the same flush. The content's
  // attachment is not guaranteed to have run before this effect when the content mounts, so wait
  // a tick before reading `service.refs`.
  $effect(() => {
    if (!presence.mounted) return;
    const itemValue = item.value;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      const node = service.refs[`content:${itemValue}`];
      if (cancelled || !node) return;
      stop = trackCollapsibleContent(node, {
        heightVar: accordionContentVars.height,
        widthVar: accordionContentVars.width,
        suppressInitialAnimation: initialOpen && !changed,
      });
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
