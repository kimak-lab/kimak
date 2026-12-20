<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";
  import Summary from "./summary.svelte";
</script>

<AccordionRoot>
  <AccordionItem value="a">
    <AccordionHeader><AccordionTrigger>A</AccordionTrigger></AccordionHeader>
    <AccordionContent>Panel</AccordionContent>
  </AccordionItem>
  <Summary />
</AccordionRoot>
