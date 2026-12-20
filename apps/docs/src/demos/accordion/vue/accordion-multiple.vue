<script setup lang="ts">
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Accordion multiple :default-value="['email', 'sms']" class="w-full max-w-md">
    <AccordionItem value="email">
      <AccordionTrigger>Email</AccordionTrigger>
      <AccordionContent>Receive a summary of your activity every Monday.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="sms">
      <AccordionTrigger>Text message</AccordionTrigger>
      <AccordionContent>Receive a code when you sign in on a new device.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="push">
      <AccordionTrigger>Push notification</AccordionTrigger>
      <AccordionContent>Receive an alert when someone replies to you.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
