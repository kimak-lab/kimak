<!-- `bind:value` on a variable that starts undefined, through the sugar root. -->
<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../index.js";

  let value = $state<string[] | undefined>(undefined);
</script>

<Accordion bind:value>
  <AccordionItem value="shipping">
    <AccordionTrigger>Shipping</AccordionTrigger>
    <AccordionContent>Three to five days.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>Returns</AccordionTrigger>
    <AccordionContent>Within 30 days.</AccordionContent>
  </AccordionItem>
</Accordion>
<output>{value === undefined ? "undefined" : value.join(",") || "none"}</output>
<button type="button" onclick={() => (value = ["returns"])}>Returns from outside</button>
