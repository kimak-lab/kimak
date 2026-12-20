<script setup lang="ts">
import { ref } from "vue";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-vue";

const value = ref(["overview"]);

function onValueChange(next: string[]) {
  if (next.length > 0) value.value = next;
}
</script>

<template>
  <Accordion :value="value" class="w-full max-w-md" @update:value="onValueChange">
    <AccordionItem value="overview">
      <AccordionTrigger>Overview</AccordionTrigger>
      <AccordionContent>A summary of your project and its latest activity.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="members">
      <AccordionTrigger>Members</AccordionTrigger>
      <AccordionContent>The people who can open and change this project.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="billing">
      <AccordionTrigger>Billing</AccordionTrigger>
      <AccordionContent>Your plan, your invoices, and your payment method.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
