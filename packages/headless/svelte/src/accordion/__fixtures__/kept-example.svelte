<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let { onValueChange }: { onValueChange: (value: string[]) => void } = $props();
  const kept = ["shipping"];
</script>

<AccordionRoot bind:value={() => kept, onValueChange}>
  <AccordionItem value="shipping">
    <AccordionHeader><AccordionTrigger>Shipping</AccordionTrigger></AccordionHeader>
    <AccordionContent>Shipping content</AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionHeader><AccordionTrigger>Returns</AccordionTrigger></AccordionHeader>
    <AccordionContent>Returns content</AccordionContent>
  </AccordionItem>
</AccordionRoot>
