<script setup lang="ts">
import {
  buttonAttrs,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@kimak/ui-vue";

const sides = ["top", "right", "bottom", "left"] as const;
</script>

<template>
  <Sheet v-for="side in sides" :key="side">
    <SheetTrigger v-bind="buttonAttrs({ variant: 'outline' })" class="capitalize">
      {{ side }}
    </SheetTrigger>
    <SheetContent :side="side">
      <SheetHeader>
        <SheetTitle>From the {{ side }}</SheetTitle>
        <SheetDescription
          >This sheet is fixed to the {{ side }} edge of the screen.</SheetDescription
        >
      </SheetHeader>
    </SheetContent>
  </Sheet>
</template>
