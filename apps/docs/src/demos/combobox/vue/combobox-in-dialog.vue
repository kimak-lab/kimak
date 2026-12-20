<script setup lang="ts">
import {
  buttonAttrs,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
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
} from "@kimak/ui-vue";

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "alan", label: "Alan Turing" },
  { value: "grace", label: "Grace Hopper" },
  { value: "linus", label: "Linus Torvalds" },
  { value: "margaret", label: "Margaret Hamilton" },
];
</script>

<template>
  <Dialog>
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Assign a task</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Assign a task</DialogTitle>
        <DialogDescription>Choose who works on it.</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel>Assignee</FieldLabel>
        <Combobox :items="people">
          <ComboboxInput placeholder="Search a person…" />
          <ComboboxContent>
            <ComboboxEmpty>No person found.</ComboboxEmpty>
            <ComboboxList>
              <template #item="{ item }">
                <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
              </template>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs({ variant: 'outline' })">Cancel</DialogClose>
        <DialogClose v-bind="buttonAttrs()">Assign</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
