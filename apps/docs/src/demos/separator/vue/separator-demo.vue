<script setup lang="ts">
import { Separator } from "@kimak/ui-vue";
</script>

<template>
  <div class="w-full max-w-sm text-sm">
    <p class="font-medium">Kimak</p>
    <p class="text-muted-foreground">Headless components for React, Vue, and Svelte.</p>
    <Separator class="my-4" />
    <div class="flex h-5 items-center gap-4">
      <span>Docs</span>
      <Separator orientation="vertical" />
      <span>Source</span>
      <Separator orientation="vertical" />
      <span>Blog</span>
    </div>
  </div>
</template>
