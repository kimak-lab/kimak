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
  <Dialog :close-on-escape="false" :close-on-interact-outside="false">
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Finish setup</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Name your workspace</DialogTitle>
        <DialogDescription>
          Escape and a click outside do not close this step. Use a button.
        </DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel>Workspace name</FieldLabel>
        <Input placeholder="Acme" />
      </Field>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs({ variant: 'outline' })">Skip for now</DialogClose>
        <DialogClose v-bind="buttonAttrs()">Continue</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
