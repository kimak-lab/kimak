<!-- Three items between two plain buttons, so Tab has somewhere to come from and go. -->
<script lang="ts">
  import {
    AccordionBody,
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";
  import type { AccordionRootProps } from "../types.js";

  const LABELS = { shipping: "Shipping", returns: "Returns", support: "Support" } as const;

  let {
    disabledItems = [],
    forceMountContent,
    ...props
  }: Omit<AccordionRootProps, "children"> & {
    disabledItems?: string[];
    forceMountContent?: boolean;
  } = $props();
</script>

<button type="button">Before</button>
<AccordionRoot {...props}>
  {#each Object.entries(LABELS) as [value, label] (value)}
    <AccordionItem {value} disabled={disabledItems.includes(value)}>
      <AccordionHeader>
        <AccordionTrigger>{label}</AccordionTrigger>
      </AccordionHeader>
      <AccordionContent forceMount={forceMountContent}>
        <AccordionBody>{label} content</AccordionBody>
      </AccordionContent>
    </AccordionItem>
  {/each}
</AccordionRoot>
<button type="button">After</button>
