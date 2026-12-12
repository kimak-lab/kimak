<script setup lang="ts">
import { useId } from "vue";
import { Label, Switch } from "@kimak/ui-vue";

const id = useId();
</script>

<template>
  <Switch :id="id" name="wifi" default-checked />
  <Label :for="id">Wi-Fi</Label>
</template>
