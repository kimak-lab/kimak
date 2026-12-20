<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let value = $state<string[]>([]);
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
  <AccordionItem value="support">
    <AccordionHeader><AccordionTrigger>Support</AccordionTrigger></AccordionHeader>
    <AccordionContent>Support content</AccordionContent>
  </AccordionItem>
</AccordionRoot>
<output>{value.join(",")}</output>
<button type="button" onclick={() => (value = ["support"])}>External</button>
