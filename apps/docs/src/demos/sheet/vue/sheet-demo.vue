<script setup lang="ts">
import {
  buttonAttrs,
  Field,
  FieldLabel,
  Input,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@kimak/ui-vue";
</script>

<template>
  <Sheet>
    <SheetTrigger v-bind="buttonAttrs({ variant: 'outline' })">Edit profile</SheetTrigger>
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Edit profile</SheetTitle>
        <SheetDescription>Change how others see you. Save when you are done.</SheetDescription>
      </SheetHeader>
      <div class="grid gap-4 px-4">
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input value="Ada Lovelace" autocomplete="name" />
        </Field>
        <Field>
          <FieldLabel>Username</FieldLabel>
          <Input value="ada" autocomplete="username" />
        </Field>
      </div>
      <SheetFooter>
        <SheetClose v-bind="buttonAttrs()">Save changes</SheetClose>
        <SheetClose v-bind="buttonAttrs({ variant: 'outline' })">Cancel</SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
