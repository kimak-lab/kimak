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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-vue";

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];
</script>

<template>
  <Dialog>
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Invite a member</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Invite a member</DialogTitle>
        <DialogDescription>Choose what the new member can do.</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel>Role</FieldLabel>
        <Select default-value="editor" :items="roles">
          <SelectTrigger>
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="role in roles" :key="role.value" :value="role.value">
              {{ role.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs({ variant: 'outline' })">Cancel</DialogClose>
        <DialogClose v-bind="buttonAttrs()">Invite</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
