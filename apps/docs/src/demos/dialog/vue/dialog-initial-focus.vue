<script setup lang="ts">
import { ref } from "vue";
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

const email = ref<InstanceType<typeof Input> | null>(null);
</script>

<template>
  <Dialog :initial-focus="() => email?.$el ?? null">
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Invite a teammate</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Invite a teammate</DialogTitle>
        <DialogDescription>The name is filled in. The email needs you.</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input value="Grace Hopper" autocomplete="off" />
      </Field>
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input ref="email" type="email" autocomplete="off" />
      </Field>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs({ variant: 'outline' })">Cancel</DialogClose>
        <DialogClose v-bind="buttonAttrs()">Send invite</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
