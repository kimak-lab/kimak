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
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Account settings</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Account settings</DialogTitle>
        <DialogDescription>Manage your account and what happens to your data.</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Dialog>
          <DialogTrigger v-bind="buttonAttrs({ variant: 'destructive' })"
            >Delete account</DialogTrigger
          >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete your account?</DialogTitle>
              <DialogDescription>This removes your data and cannot be undone.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose v-bind="buttonAttrs({ variant: 'outline' })">Keep account</DialogClose>
              <DialogClose v-bind="buttonAttrs({ variant: 'destructive' })">Delete</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
