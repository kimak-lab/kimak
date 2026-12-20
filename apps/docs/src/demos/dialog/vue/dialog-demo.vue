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
  Field,
  FieldLabel,
  Input,
} from "@kimak/ui-vue";
</script>

<template>
  <Dialog>
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Edit profile</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Change how others see you. Save when you are done.</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input value="Ada Lovelace" autocomplete="name" />
      </Field>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs({ variant: 'outline' })">Cancel</DialogClose>
        <DialogClose v-bind="buttonAttrs()">Save</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
