<script setup lang="ts">
import { CheckboxIndicator, CheckboxRoot } from "@kimak/ui-vue";

const DIETS = ["Vegetarian", "Vegan", "Gluten-free"];
</script>

<template>
  <CheckboxRoot
    v-for="diet in DIETS"
    :key="diet"
    name="diet"
    :value="diet.toLowerCase()"
    class="h-8 w-auto gap-1.5 rounded-full px-3 text-sm font-medium text-foreground data-[state=checked]:text-primary-foreground"
  >
    <CheckboxIndicator />
    {{ diet }}
  </CheckboxRoot>
</template>
