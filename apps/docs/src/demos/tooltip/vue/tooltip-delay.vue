<script setup lang="ts">
import {
  buttonAttrs,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@kimak/ui-vue";
</script>

<template>
  <Tooltip :open-delay="100">
    <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline' })">Own delay</TooltipTrigger>
    <TooltipContent>Opens after 100 ms</TooltipContent>
  </Tooltip>
  <TooltipProvider :open-delay="1200">
    <Tooltip>
      <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline' })">First</TooltipTrigger>
      <TooltipContent>Opens after 1.2 s</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline' })">Second</TooltipTrigger>
      <TooltipContent>Opens at once after the first</TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
