<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-svelte";
</script>

<Accordion orientation="horizontal" class="w-full max-w-xl">
  <AccordionItem value="design" class="px-3">
    <AccordionTrigger>Design</AccordionTrigger>
    <AccordionContent>Sketch the screens.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="build" class="px-3">
    <AccordionTrigger>Build</AccordionTrigger>
    <AccordionContent>Write the code.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="ship" class="px-3">
    <AccordionTrigger>Ship</AccordionTrigger>
    <AccordionContent>Release it to your users.</AccordionContent>
  </AccordionItem>
</Accordion>
