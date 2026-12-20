<script setup lang="ts">
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Accordion class="w-full max-w-md">
    <AccordionItem value="install">
      <AccordionTrigger :header-props="{ as: 'h2' }">Install the package</AccordionTrigger>
      <AccordionContent>Add it to your project with your package manager.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="import">
      <AccordionTrigger :header-props="{ as: 'h2' }">Import the parts</AccordionTrigger>
      <AccordionContent>Import each part by its name from the package.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
