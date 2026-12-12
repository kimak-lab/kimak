<script setup lang="ts">
import { Label, Switch } from "@kimak/ui-vue";
</script>

<template>
  <Label>
    <Switch name="sync" disabled />
    Sync contacts
  </Label>
  <Label>
    <Switch name="backup" default-checked read-only />
    Backup enabled by your administrator
  </Label>
</template>
