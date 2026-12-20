<script setup lang="ts">
import { ref } from "vue";
import { Toggle } from "@kimak/ui-vue";

const pressed = ref(false);
</script>

<template>
  <Toggle v-model:pressed="pressed" variant="outline">Bold</Toggle>
  <p class="text-sm text-muted-foreground">Bold is {{ pressed ? "on" : "off" }}.</p>
</template>
