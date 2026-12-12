<script setup lang="ts">
import { useId } from "vue";
import { Input, Label } from "@kimak/ui-vue";

const id = useId();
</script>

<template>
  <Label :for="id">Email</Label>
  <Input :id="id" type="email" autocomplete="email" class="max-w-xs" />
</template>
