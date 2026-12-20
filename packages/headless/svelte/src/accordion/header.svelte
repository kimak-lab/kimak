<!--
  @component
  The heading that wraps a trigger, an `<h3>` by default. Its level is yours to choose: name
  another heading element with `as` (`as="h2"`) so it fits the page outline. Put it inside an
  `AccordionItem`.

  It updates only when its own item's slice of the accordion changes.
-->
<script lang="ts">
  import { connectAccordion, selectAccordionItemState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useAccordionContext, useAccordionItemContext } from "./context.js";
  import type { AccordionHeaderProps } from "./types.js";

  let { children, as = "h3", ...rest }: AccordionHeaderProps = $props();
  const { service } = useAccordionContext();
  const item = useAccordionItemContext();
  const getItemState = useSelector(service, (snapshot) =>
    selectAccordionItemState(snapshot, item.value),
  );

  // See the item: the slice, the item's own props, and the consumer's props are all it reads.
  const merged = $derived.by(() => {
    getItemState();
    const itemProps = { value: item.value, disabled: item.disabled };
    const partProps = untrack(() =>
      connectAccordion(service, normalizeProps).getHeaderProps(itemProps),
    );
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
