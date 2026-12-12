<script setup lang="ts">
import { ref } from "vue";
import { Label, Switch } from "@kimak/ui-vue";

const checked = ref(false);
</script>

<template>
  <Label>
    <Switch v-model:checked="checked" />
    Bluetooth
  </Label>
  <p class="text-sm text-muted-foreground">Bluetooth is {{ checked ? "on" : "off" }}.</p>
</template>
