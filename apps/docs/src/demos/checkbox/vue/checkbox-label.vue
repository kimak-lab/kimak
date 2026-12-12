<script setup lang="ts">
import { useId } from "vue";
import { Checkbox, Label } from "@kimak/ui-vue";

const id = useId();
</script>

<template>
  <Checkbox :id="id" name="updates" />
  <Label :for="id">Email me about product updates</Label>
</template>
