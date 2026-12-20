<script setup lang="ts">
import { Button, toast, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button
    variant="outline"
    @click="toast({ title: 'Event created', description: 'Friday, January 8 at 9:00 AM' })"
  >
    Show toast
  </Button>
  <Toaster />
</template>
