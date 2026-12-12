<script setup lang="ts">
import { ref } from "vue";
import { Checkbox, Label, type CheckboxCheckedState } from "@kimak/ui-vue";

const checked = ref<CheckboxCheckedState>("indeterminate");
</script>

<template>
  <Label>
    <Checkbox v-model:checked="checked">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path :d="checked === 'indeterminate' ? 'M6 12h12' : 'M5 12l5 5 9-10'" />
      </svg>
    </Checkbox>
    Include archived projects
  </Label>
</template>
