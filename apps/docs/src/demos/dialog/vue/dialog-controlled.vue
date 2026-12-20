<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  buttonAttrs,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@kimak/ui-vue";

const open = ref(false);
const archived = ref(false);

function archive() {
  archived.value = true;
  open.value = false;
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Archive project</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Archive this project?</DialogTitle>
        <DialogDescription>You can restore it from the archive at any time.</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs({ variant: 'outline' })">Cancel</DialogClose>
        <Button @click="archive">Archive</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
  <p class="text-sm text-muted-foreground">
    The project is {{ archived ? "archived" : "active" }}. The dialog is
    {{ open ? "open" : "closed" }}.
  </p>
</template>
