<script setup lang="ts">
import { ref } from "vue";
import { Button } from "@kimak/ui-vue";

const saving = ref(false);

function save() {
  saving.value = true;
  window.setTimeout(() => (saving.value = false), 1200);
}
</script>

<template>
  <Button loading>Saving</Button>
  <Button :loading="saving" @press="save">Save</Button>
</template>
