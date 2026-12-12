<script setup lang="ts">
import { Button, ButtonGroup, ButtonGroupSeparator } from "@kimak/ui-vue";
</script>

<template>
  <ButtonGroup aria-label="Clipboard">
    <Button variant="secondary" size="sm">Copy</Button>
    <ButtonGroupSeparator />
    <Button variant="secondary" size="sm">Paste</Button>
  </ButtonGroup>
</template>
