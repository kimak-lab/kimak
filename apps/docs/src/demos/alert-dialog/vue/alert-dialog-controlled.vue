<script setup lang="ts">
import { ref } from "vue";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
} from "@kimak/ui-vue";

const open = ref(false);
const removed = ref(0);
</script>

<template>
  <Button variant="outline" @press="open = true">Remove file</Button>
  <AlertDialog v-model:open="open">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Remove this file?</AlertDialogTitle>
        <AlertDialogDescription
          >The file moves to the trash. You can restore it for 30 days.</AlertDialogDescription
        >
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep file</AlertDialogCancel>
        <AlertDialogAction @click="removed += 1">Remove</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
  <p class="text-sm text-muted-foreground">
    Files removed: {{ removed }}. The dialog is {{ open ? "open" : "closed" }}.
  </p>
</template>
