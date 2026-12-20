<script setup lang="ts">
import { ref, useId } from "vue";
import { Button, Label, Slider } from "@kimak/ui-vue";

const thumbNames = ["Minimum price", "Maximum price"];
const id = useId();
const submitted = ref("");

function thumbProps(index: number) {
  return { "aria-label": thumbNames[index] };
}

function handleSubmit(event: Event) {
  const data = new FormData(event.currentTarget as HTMLFormElement);
  submitted.value = Array.from(data, ([name, value]) => `${name}=${value}`).join(", ");
}
</script>

<template>
  <form class="grid w-full max-w-sm gap-5" @submit.prevent="handleSubmit" @reset="submitted = ''">
    <div class="grid gap-3">
      <Label :id="id">Volume</Label>
      <Slider :aria-labelledby="id" name="volume" :default-value="[50]" />
    </div>
    <div class="grid gap-3">
      <span class="text-sm font-medium">Price range</span>
      <Slider name="price" :default-value="[20, 80]" :thumb-props="thumbProps" />
    </div>
    <div class="flex gap-2">
      <Button type="submit">Save</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
    <output v-if="submitted" class="text-sm text-muted-foreground">{{ submitted }}</output>
  </form>
</template>
