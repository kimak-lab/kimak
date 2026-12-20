<script setup lang="ts">
import { buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-vue";

const sides = ["top", "right", "bottom", "left"] as const;
</script>

<template>
  <Tooltip v-for="side in sides" :key="side" :side="side">
    <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline' })">{{ side }}</TooltipTrigger>
    <TooltipContent>Placed on the {{ side }}</TooltipContent>
  </Tooltip>
</template>
