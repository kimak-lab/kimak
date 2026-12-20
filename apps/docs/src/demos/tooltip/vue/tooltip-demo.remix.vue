<script setup lang="ts">
import {
  buttonAttrs,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@kimak/ui-vue";
import { RiBold, RiItalic, RiUnderline } from "@remixicon/vue";
</script>

<template>
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline', size: 'icon' })" aria-label="Bold">
        <RiBold aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>Bold (Ctrl+B)</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger
        v-bind="buttonAttrs({ variant: 'outline', size: 'icon' })"
        aria-label="Italic"
      >
        <RiItalic aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>Italic (Ctrl+I)</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger
        v-bind="buttonAttrs({ variant: 'outline', size: 'icon' })"
        aria-label="Underline"
      >
        <RiUnderline aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>Underline (Ctrl+U)</TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
