<script setup lang="ts">
import { Button, Kbd } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" aria-keyshortcuts="Control+S">
    Save
    <Kbd aria-hidden="true">Ctrl+S</Kbd>
  </Button>
</template>
