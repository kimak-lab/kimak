<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  buttonAttrs,
} from "@kimak/ui-vue";
</script>

<template>
  <AlertDialog close-on-interact-outside>
    <AlertDialogTrigger v-bind="buttonAttrs({ variant: 'outline' })"
      >Discard draft</AlertDialogTrigger
    >
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Discard this draft?</AlertDialogTitle>
        <AlertDialogDescription>
          Click outside this box to keep editing. The draft is not saved anywhere else.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep editing</AlertDialogCancel>
        <AlertDialogAction variant="destructive">Discard</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
