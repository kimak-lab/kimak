<script setup lang="ts">
import { ref } from "vue";
import { Button, Label, Switch } from "@kimak/ui-vue";

const submitted = ref("");

function handleSubmit(event: Event) {
  const data = new FormData(event.currentTarget as HTMLFormElement);
  submitted.value = JSON.stringify(Object.fromEntries(data));
}
</script>

<template>
  <form class="grid gap-4" @submit.prevent="handleSubmit" @reset="submitted = ''">
    <Label>
      <Switch name="alerts" required />
      Security alerts
    </Label>
    <Label>
      <Switch name="digest" value="weekly" default-checked />
      Weekly digest
    </Label>
    <div class="flex gap-2">
      <Button type="submit">Save</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
    <output v-if="submitted" class="text-sm text-muted-foreground">{{ submitted }}</output>
  </form>
</template>
