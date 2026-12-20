<script setup lang="ts">
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-vue";
</script>

<template>
  <HoverCard :open-delay="100" :close-delay="100">
    <HoverCardTrigger
      href="https://example.com/quick"
      target="_blank"
      rel="noreferrer"
      class="text-sm underline underline-offset-4"
    >
      Quick
    </HoverCardTrigger>
    <HoverCardContent>
      <p>Opens after 100 ms and closes 100 ms after you leave.</p>
    </HoverCardContent>
  </HoverCard>
  <HoverCard :open-delay="1000" :close-delay="800">
    <HoverCardTrigger
      href="https://example.com/slow"
      target="_blank"
      rel="noreferrer"
      class="text-sm underline underline-offset-4"
    >
      Slow
    </HoverCardTrigger>
    <HoverCardContent>
      <p>Opens after 1 s and closes 800 ms after you leave.</p>
    </HoverCardContent>
  </HoverCard>
</template>
