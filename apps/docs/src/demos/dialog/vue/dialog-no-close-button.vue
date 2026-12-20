<script setup lang="ts">
import {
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
</script>

<template>
  <Dialog>
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Show notice</DialogTrigger>
    <DialogContent :show-close-button="false">
      <DialogHeader>
        <DialogTitle>Terms have changed</DialogTitle>
        <DialogDescription>
          We updated our terms of service. They apply from the first of next month.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs()">Got it</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
