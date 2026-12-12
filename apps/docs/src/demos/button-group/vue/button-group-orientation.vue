<script setup lang="ts">
import { Button, ButtonGroup } from "@kimak/ui-vue";
</script>

<template>
  <ButtonGroup orientation="vertical" aria-label="Zoom">
    <Button variant="outline" size="icon" aria-label="Zoom in">+</Button>
    <Button variant="outline" size="icon" aria-label="Zoom out">−</Button>
  </ButtonGroup>
</template>
