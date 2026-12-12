<script setup lang="ts">
import { ref } from "vue";
import { Checkbox, Label, type CheckboxCheckedState } from "@kimak/ui-vue";

const checked = ref<CheckboxCheckedState>(false);
</script>

<template>
  <Label>
    <Checkbox v-model:checked="checked" />
    Show hidden files
  </Label>
  <p class="text-sm text-muted-foreground">
    Hidden files are {{ checked ? "shown" : "not shown" }}.
  </p>
</template>
