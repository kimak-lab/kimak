<script setup lang="ts">
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-vue";

const sides = ["top", "right", "bottom", "left"] as const;
</script>

<template>
  <HoverCard v-for="side in sides" :key="side" :side="side">
    <HoverCardTrigger
      :href="`https://example.com/${side}`"
      target="_blank"
      rel="noreferrer"
      class="text-sm underline underline-offset-4"
    >
      {{ side }}
    </HoverCardTrigger>
    <HoverCardContent>
      <p>Placed on the {{ side }}.</p>
    </HoverCardContent>
  </HoverCard>
</template>
