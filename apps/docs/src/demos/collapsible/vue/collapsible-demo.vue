<script setup lang="ts">
import { buttonAttrs, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Collapsible class="w-full max-w-sm">
    <div class="flex items-center justify-between gap-4 pb-2">
      <p class="text-sm font-medium">Starred repositories</p>
      <CollapsibleTrigger v-bind="buttonAttrs({ variant: 'outline', size: 'sm' })">
        More repositories
      </CollapsibleTrigger>
    </div>
    <div class="rounded-md border px-4 py-2 font-mono text-sm">kimak/core</div>
    <CollapsibleContent>
      <div class="flex flex-col gap-2 pt-2">
        <div class="rounded-md border px-4 py-2 font-mono text-sm">kimak/spec</div>
        <div class="rounded-md border px-4 py-2 font-mono text-sm">kimak/tailwind</div>
      </div>
    </CollapsibleContent>
  </Collapsible>
</template>
