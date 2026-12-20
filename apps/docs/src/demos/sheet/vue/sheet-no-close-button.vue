<script setup lang="ts">
import {
  buttonAttrs,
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
    <SheetTrigger v-bind="buttonAttrs({ variant: 'outline' })">Cookie settings</SheetTrigger>
    <SheetContent side="bottom" :show-close-button="false">
      <SheetHeader>
        <SheetTitle>Cookies</SheetTitle>
        <SheetDescription>
          We use one cookie to keep you signed in. Accept it or decline it.
        </SheetDescription>
      </SheetHeader>
      <SheetFooter>
        <SheetClose v-bind="buttonAttrs()">Accept</SheetClose>
        <SheetClose v-bind="buttonAttrs({ variant: 'outline' })">Decline</SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
