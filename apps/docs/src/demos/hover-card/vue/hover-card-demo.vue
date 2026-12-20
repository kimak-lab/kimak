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
    <HoverCardContent>
      <div class="flex gap-3">
        <div
          aria-hidden="true"
          class="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium"
        >
          MC
        </div>
        <div class="space-y-1">
          <p class="font-medium">Mira Chen</p>
          <p class="text-muted-foreground">Designs accessible interfaces in Lisbon.</p>
          <p class="text-xs text-muted-foreground">Joined March 2024</p>
        </div>
      </div>
    </HoverCardContent>
  </HoverCard>
</template>
