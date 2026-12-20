<script setup lang="ts">
import { Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Tooltip>
    <TooltipTrigger
      as="a"
      href="/docs/components/button"
      class="text-sm underline underline-offset-4"
    >
      Button
    </TooltipTrigger>
    <TooltipContent>Variants, sizes, and the loading state</TooltipContent>
  </Tooltip>
</template>
