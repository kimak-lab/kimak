<script setup lang="ts">
import { ref, useId } from "vue";
import { Button, Label, RadioGroup, RadioGroupItem } from "@kimak/ui-vue";

const id = useId();
const submitted = ref("");

function handleSubmit(event: Event) {
  const data = new FormData(event.currentTarget as HTMLFormElement);
  submitted.value = JSON.stringify(Object.fromEntries(data));
}
</script>

<template>
  <form class="grid gap-4" @submit.prevent="handleSubmit" @reset="submitted = ''">
    <div class="grid gap-3">
      <Label :id="id">Delivery speed</Label>
      <RadioGroup :aria-labelledby="id" name="delivery" required>
        <Label>
          <RadioGroupItem value="standard" />
          Standard
        </Label>
        <Label>
          <RadioGroupItem value="express" />
          Express
        </Label>
      </RadioGroup>
    </div>
    <div class="flex gap-2">
      <Button type="submit">Order</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
    <output v-if="submitted" class="text-sm text-muted-foreground">{{ submitted }}</output>
  </form>
</template>
