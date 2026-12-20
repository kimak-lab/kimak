<!--
  Preview entry: the one Vue island that renders any example of this folder. Identical in every
  demo folder; copy it unchanged. The glob is per folder so each component gets its own chunk.
-->
<script setup lang="ts">
import type { Component } from "vue";

const { example } = defineProps<{ example: string }>();

const examples = import.meta.glob<Component>("./vue/*.vue", { eager: true, import: "default" });
</script>

<template>
  <component :is="examples[`./vue/${example}.vue`]" />
</template>
