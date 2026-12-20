<script setup lang="ts">
import { ref } from "vue";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  buttonAttrs,
} from "@kimak/ui-vue";

const open = ref(false);
const deleting = ref(false);

function onOpenChange(next: boolean) {
  if (!deleting.value) open.value = next;
}

async function remove() {
  deleting.value = true;
  // Stands in for the request.
  await new Promise((resolve) => window.setTimeout(resolve, 1500));
  deleting.value = false;
  open.value = false;
}
</script>

<template>
  <AlertDialog :open="open" @update:open="onOpenChange">
    <AlertDialogTrigger v-bind="buttonAttrs({ variant: 'outline' })"
      >Delete project</AlertDialogTrigger
    >
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>
          This deletes the project and all its files for good. You cannot undo it.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <Button variant="destructive" :loading="deleting" @press="remove">Delete project</Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
