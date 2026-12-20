<!-- `bind:value` on a variable that starts undefined, so the accordion starts from its own default. -->
<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let value = $state<string[] | undefined>(undefined);
</script>

<AccordionRoot bind:value>
  <AccordionItem value="shipping">
    <AccordionHeader><AccordionTrigger>Shipping</AccordionTrigger></AccordionHeader>
    <AccordionContent>Shipping content</AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionHeader><AccordionTrigger>Returns</AccordionTrigger></AccordionHeader>
    <AccordionContent>Returns content</AccordionContent>
  </AccordionItem>
</AccordionRoot>
<output>{value === undefined ? "undefined" : value.join(",") || "none"}</output>
