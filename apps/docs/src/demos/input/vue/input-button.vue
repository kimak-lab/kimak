<script setup lang="ts">
import { Button, ButtonGroup, Input } from "@kimak/ui-vue";
</script>

<template>
  <ButtonGroup aria-label="Newsletter" class="max-w-sm">
    <Input type="email" placeholder="Email" aria-label="Email" />
    <Button variant="outline">Subscribe</Button>
  </ButtonGroup>
</template>
