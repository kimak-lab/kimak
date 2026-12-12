<script setup lang="ts">
import { Textarea } from "@kimak/ui-vue";

const NOTES = `Agenda for Monday:
- Review the release checklist
- Assign the open bugs
- Pick a date for the retro

Add a line and the textarea grows.`;
</script>

<template>
  <Textarea :value="NOTES" aria-label="Notes" class="max-h-48 max-w-sm" />
</template>
