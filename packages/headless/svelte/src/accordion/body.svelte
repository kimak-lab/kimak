<!--
  @component
  The layout wrapper inside an `AccordionContent`. It carries the padding and the text size,
  because the content itself animates its height down to zero and cannot hold padding. It has no
  state of its own, so it does not subscribe to the accordion; it only reads its item, which it
  must be inside.
-->
<script lang="ts">
  import { connectAccordion } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useAccordionContext, useAccordionItemContext } from "./context.js";
  import type { AccordionBodyProps } from "./types.js";

  let { children, as = "div", ...rest }: AccordionBodyProps = $props();
  const { service } = useAccordionContext();
  const item = useAccordionItemContext();

  // Core reads nothing from the snapshot or the item's props for the body, so both stay inside
  // `untrack`: nothing but the consumer's props re-derives it.
  const merged = $derived.by(() => {
    const partProps = untrack(() =>
      connectAccordion(service, normalizeProps).getBodyProps({
        value: item.value,
        disabled: item.disabled,
      }),
    );
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
