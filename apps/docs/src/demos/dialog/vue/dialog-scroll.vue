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

const sections = Array.from({ length: 12 }, (_, index) => index + 1);
</script>

<template>
  <Dialog>
    <DialogTrigger v-bind="buttonAttrs({ variant: 'outline' })">Read the terms</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Terms of service</DialogTitle>
        <DialogDescription>Scroll to read all twelve sections.</DialogDescription>
      </DialogHeader>
      <div
        role="region"
        aria-label="Terms of service"
        tabindex="0"
        class="max-h-60 overflow-y-auto rounded-md p-2 text-sm"
      >
        <p v-for="section in sections" :key="section" class="mb-3">
          {{ section }}. You keep ownership of what you create. We store it only to run the service
          for you, and we remove it within thirty days after you delete your account.
        </p>
      </div>
      <DialogFooter>
        <DialogClose v-bind="buttonAttrs()">Accept</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
