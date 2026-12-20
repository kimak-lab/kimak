<script setup lang="ts">
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Tooltip>
    <TooltipTrigger as="span" tabindex="0">
      <Button disabled>Publish</Button>
    </TooltipTrigger>
    <TooltipContent>Add a title before you publish</TooltipContent>
  </Tooltip>
</template>
