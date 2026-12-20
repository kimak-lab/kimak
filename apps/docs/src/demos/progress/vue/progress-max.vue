<script setup lang="ts">
import { ref } from "vue";
import { Button, Progress } from "@kimak/ui-vue";

const STEPS = 8;
const step = ref(3);
</script>

<template>
  <Progress
    :value="step"
    :max="STEPS"
    aria-label="Checkout"
    :aria-valuetext="`Step ${step} of ${STEPS}`"
    class="w-60"
  />
  <span class="w-20 text-sm">Step {{ step }} of {{ STEPS }}</span>
  <Button variant="outline" size="sm" :disabled="step === 0" @click="step--">Back</Button>
  <Button variant="outline" size="sm" :disabled="step === STEPS" @click="step++">Next</Button>
</template>
