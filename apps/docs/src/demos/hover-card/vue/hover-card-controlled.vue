<script setup lang="ts">
import { ref } from "vue";
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-vue";

const open = ref(false);
</script>

<template>
  <HoverCard v-model:open="open">
    <HoverCardTrigger
      href="https://example.com/mira"
      target="_blank"
      rel="noreferrer"
      class="text-sm font-medium underline underline-offset-4"
    >
      @mira
    </HoverCardTrigger>
    <HoverCardContent>
      <p>Mira Chen designs accessible interfaces in Lisbon.</p>
    </HoverCardContent>
  </HoverCard>
  <Button variant="secondary" @click="open = true">Show card</Button>
  <p class="text-sm text-muted-foreground">The card is {{ open ? "open" : "closed" }}.</p>
</template>
