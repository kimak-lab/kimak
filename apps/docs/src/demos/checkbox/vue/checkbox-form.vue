<script setup lang="ts">
import { ref } from "vue";
import { Button, Checkbox, Label } from "@kimak/ui-vue";

const submitted = ref("");

function handleSubmit(event: Event) {
  const data = new FormData(event.currentTarget as HTMLFormElement);
  submitted.value = JSON.stringify(Object.fromEntries(data));
}
</script>

<template>
  <form class="grid gap-4" @submit.prevent="handleSubmit" @reset="submitted = ''">
    <Label>
      <Checkbox name="terms" required />
      Accept the terms and conditions
    </Label>
    <Label>
      <Checkbox name="newsletter" value="weekly" default-checked />
      Send me the weekly newsletter
    </Label>
    <div class="flex gap-2">
      <Button type="submit">Submit</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
    <output v-if="submitted" class="text-sm text-muted-foreground">{{ submitted }}</output>
  </form>
</template>
