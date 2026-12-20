<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../index.js";
  import Count from "./count.svelte";
</script>

<Accordion multiple>
  <AccordionItem value="a">
    <AccordionTrigger>A</AccordionTrigger>
    <AccordionContent>Panel</AccordionContent>
  </AccordionItem>
  <Count />
</Accordion>
