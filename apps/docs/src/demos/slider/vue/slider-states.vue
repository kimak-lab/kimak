<script setup lang="ts">
import { useId } from "vue";
import { Label, Slider } from "@kimak/ui-vue";

const id = useId();
</script>

<template>
  <div class="grid w-full max-w-sm gap-6">
    <div class="grid gap-3">
      <Label :id="`${id}-disabled`">Disabled</Label>
      <Slider :aria-labelledby="`${id}-disabled`" :default-value="[40]" disabled />
    </div>
    <div class="grid gap-3">
      <Label :id="`${id}-readonly`">Read-only</Label>
      <Slider :aria-labelledby="`${id}-readonly`" :default-value="[60]" read-only />
    </div>
  </div>
</template>
