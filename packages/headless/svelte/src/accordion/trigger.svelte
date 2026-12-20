<!--
  @component
  The `<button>` that opens and closes the content of its item. Put it inside an
  `AccordionHeader`. Click, Enter, and Space toggle it through the native button. It is natively
  `disabled` while its item or the accordion is disabled, and `aria-expanded` and `aria-controls`
  describe the content. Every enabled trigger is a tab stop; the arrow keys, Home, and End move
  focus to the other enabled triggers.

  It updates only when its own item's slice of the accordion changes, so toggling another item
  does not touch it.
-->
<script lang="ts">
  import { connectAccordion, omitNativeButtonAttrs, selectAccordionItemState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useAccordionContext, useAccordionItemContext } from "./context.js";
  import type { AccordionTriggerProps } from "./types.js";

  let { children, as = "button", ...rest }: AccordionTriggerProps = $props();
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
      connectAccordion(service, normalizeProps).getTriggerProps(itemProps),
    );
    return mergeProps(partProps, rest);
  });
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
