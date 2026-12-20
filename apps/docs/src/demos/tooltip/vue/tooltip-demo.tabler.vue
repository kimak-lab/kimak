<script setup lang="ts">
import {
  buttonAttrs,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@kimak/ui-vue";
import { IconBold, IconItalic, IconUnderline } from "@tabler/icons-vue";
</script>

<template>
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline', size: 'icon' })" aria-label="Bold">
        <IconBold aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>Bold (Ctrl+B)</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger
        v-bind="buttonAttrs({ variant: 'outline', size: 'icon' })"
        aria-label="Italic"
      >
        <IconItalic aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>Italic (Ctrl+I)</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger
        v-bind="buttonAttrs({ variant: 'outline', size: 'icon' })"
        aria-label="Underline"
      >
        <IconUnderline aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>Underline (Ctrl+U)</TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
