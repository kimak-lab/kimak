<script setup lang="ts">
import { ref } from "vue";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
} from "@kimak/ui-vue";

const sections = ["profile", "security", "notifications"];
const value = ref<string[]>([]);
</script>

<template>
  <Accordion v-model:value="value" multiple class="w-full max-w-md">
    <AccordionItem value="profile">
      <AccordionTrigger>Profile</AccordionTrigger>
      <AccordionContent>Change your name and your photo.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="security">
      <AccordionTrigger>Security</AccordionTrigger>
      <AccordionContent>Choose a password and set up two-step sign in.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="notifications">
      <AccordionTrigger>Notifications</AccordionTrigger>
      <AccordionContent>Pick the emails you want to receive.</AccordionContent>
    </AccordionItem>
  </Accordion>
  <Button variant="outline" size="sm" @click="value = sections">Open all</Button>
  <Button variant="outline" size="sm" @click="value = []">Close all</Button>
  <p class="text-sm text-muted-foreground">
    Open sections: {{ value.length > 0 ? value.join(", ") : "none" }}.
  </p>
</template>
