<script setup lang="ts">
import { ref } from "vue";
import { Button, Label, RadioGroup, RadioGroupItem } from "@kimak/ui-vue";

const value = ref("comfortable");
</script>

<template>
  <div class="grid gap-4">
    <RadioGroup v-model:value="value" aria-label="Density">
      <Label>
        <RadioGroupItem value="default" />
        Default
      </Label>
      <Label>
        <RadioGroupItem value="comfortable" />
        Comfortable
      </Label>
      <Label>
        <RadioGroupItem value="compact" />
        Compact
      </Label>
    </RadioGroup>
    <p class="text-sm text-muted-foreground">Density: {{ value || "none" }}.</p>
    <Button variant="outline" size="sm" class="w-fit" @click="value = ''">Clear</Button>
  </div>
</template>
