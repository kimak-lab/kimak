<script setup lang="ts">
import { Checkbox, Label } from "@kimak/ui-vue";
</script>

<template>
  <Label>
    <Checkbox name="sync" disabled />
    Sync contacts
  </Label>
  <Label>
    <Checkbox name="terms" default-checked read-only />
    Terms accepted
  </Label>
</template>
