<script setup lang="ts">
import { buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Tooltip>
    <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline' })">Save</TooltipTrigger>
    <TooltipContent :show-arrow="false">Save the document</TooltipContent>
  </Tooltip>
</template>
