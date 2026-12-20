<script setup lang="ts">
import { ref } from "vue";
import { Button, buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-vue";

const open = ref(false);
</script>

<template>
  <Tooltip v-model:open="open">
    <TooltipTrigger v-bind="buttonAttrs({ variant: 'outline' })">Save</TooltipTrigger>
    <TooltipContent>Save the document</TooltipContent>
  </Tooltip>
  <Button variant="secondary" @click="open = true">Show tooltip</Button>
  <p class="text-sm text-muted-foreground">The tooltip is {{ open ? "open" : "closed" }}.</p>
</template>
