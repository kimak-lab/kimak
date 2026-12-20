<!--
  @component
  One section of the accordion: the `<div>` that holds a header and a content. It shares its
  `value` and `disabled` with the header, trigger, content, and body inside it, which throw
  outside an item.

  It updates only when its own slice of the accordion changes (open, the accordion's `disabled`
  and `orientation`, and whether its trigger and content are rendered), so toggling another item
  does not touch it.
-->
<script lang="ts">
  import { connectAccordion, selectAccordionItemState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideAccordionItemContext, useAccordionContext } from "./context.js";
  import type { AccordionItemProps } from "./types.js";

  let { children, value, disabled, as = "div", ...rest }: AccordionItemProps = $props();
  const { service } = useAccordionContext();
  const getItemState = useSelector(service, (snapshot) =>
    selectAccordionItemState(snapshot, value),
  );
  // Getters, so the parts inside follow a change of the item's own props.
  provideAccordionItemContext({
    get value() {
      return value;
    },
    get disabled() {
      return disabled;
    },
  });

  // The slice is the only dependency on the machine: it keeps its identity while it is equal, so
  // other items' changes do not re-derive these props. Core builds item props from that slice
  // only, so reading the whole snapshot inside `untrack`, without subscribing to it, cannot go
  // stale. The item's own props are read outside `untrack`, so a change of `value` or `disabled`
  // still re-derives.
  const merged = $derived.by(() => {
    getItemState();
    const itemProps = { value, disabled };
    const partProps = untrack(() =>
      connectAccordion(service, normalizeProps).getItemProps(itemProps),
    );
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
