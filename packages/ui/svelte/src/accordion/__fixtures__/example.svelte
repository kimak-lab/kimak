<script lang="ts">
  import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    type AccordionProps,
  } from "../index.js";

  let props: Omit<AccordionProps, "children"> = $props();
</script>

<Accordion {...props}>
  <AccordionItem value="shipping">
    <AccordionTrigger>Shipping</AccordionTrigger>
    <AccordionContent>Three to five days.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>Returns</AccordionTrigger>
    <AccordionContent>Within 30 days.</AccordionContent>
  </AccordionItem>
</Accordion>
