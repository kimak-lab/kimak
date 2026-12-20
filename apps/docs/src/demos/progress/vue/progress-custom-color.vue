<script setup lang="ts">
import { Progress } from "@kimak/ui-vue";
</script>

<template>
  <Progress :value="72" aria-label="Battery" class="w-60 *:data-[slot=indicator]:bg-emerald-500" />
</template>
