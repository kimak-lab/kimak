<script setup lang="ts">
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-vue";
</script>

<template>
  <HoverCard>
    <HoverCardTrigger
      href="https://example.com/mira"
      target="_blank"
      rel="noreferrer"
      class="text-sm font-medium underline underline-offset-4"
    >
      @mira
    </HoverCardTrigger>
    <HoverCardContent show-arrow>
      <p>Mira Chen designs accessible interfaces in Lisbon.</p>
    </HoverCardContent>
  </HoverCard>
</template>
