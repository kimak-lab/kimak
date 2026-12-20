<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-vue";

const submitted = ref("");

function handleSubmit(event: Event) {
  const data = new FormData(event.currentTarget as HTMLFormElement);
  submitted.value = JSON.stringify(Object.fromEntries(data));
}
</script>

<template>
  <form class="grid w-56 gap-4" @submit.prevent="handleSubmit" @reset="submitted = ''">
    <Field>
      <FieldLabel>Fruit</FieldLabel>
      <Select name="fruit" required>
        <SelectTrigger>
          <SelectValue placeholder="Pick a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="blueberry">Blueberry</SelectItem>
        </SelectContent>
      </Select>
    </Field>
    <div class="flex gap-2">
      <Button type="submit">Submit</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
    <output v-if="submitted" class="text-sm text-muted-foreground">{{ submitted }}</output>
  </form>
</template>
