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
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@kimak/ui-vue";

const confirmOpen = ref(false);
const deleted = ref(false);
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger v-bind="buttonAttrs({ variant: 'outline' })">
      report.pdf
    </DropdownMenuTrigger>
    <DropdownMenuContent class="w-40">
      <DropdownMenuItem>Rename</DropdownMenuItem>
      <DropdownMenuItem>Duplicate</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" @click="confirmOpen = true">Delete…</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  <AlertDialog v-model:open="confirmOpen">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete report.pdf?</AlertDialogTitle>
        <AlertDialogDescription
          >The file is deleted for good. You cannot undo it.</AlertDialogDescription
        >
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="deleted = true">Delete</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
  <p class="text-sm text-muted-foreground">The file is {{ deleted ? "deleted" : "kept" }}.</p>
</template>
