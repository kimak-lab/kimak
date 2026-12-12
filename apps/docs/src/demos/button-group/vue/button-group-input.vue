<script setup lang="ts">
import { useId } from "vue";
import { Button, ButtonGroup, ButtonGroupText } from "@kimak/ui-vue";

const id = useId();
</script>

<template>
  <ButtonGroup>
    <ButtonGroupText as="label" :for="id">https://</ButtonGroupText>
    <input
      :id="id"
      placeholder="example.com"
      class="h-9 border-y border-e border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    />
    <Button variant="outline">Go</Button>
  </ButtonGroup>
</template>
