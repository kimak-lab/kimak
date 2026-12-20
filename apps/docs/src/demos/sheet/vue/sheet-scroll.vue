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

const releases = Array.from({ length: 20 }, (_, index) => `1.${20 - index}.0`);
</script>

<template>
  <Sheet>
    <SheetTrigger v-bind="buttonAttrs({ variant: 'outline' })">Release notes</SheetTrigger>
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Release notes</SheetTitle>
        <SheetDescription
          >The header and the footer stay in view while you scroll.</SheetDescription
        >
      </SheetHeader>
      <div
        role="region"
        aria-label="Release notes"
        tabindex="0"
        class="mx-4 min-h-0 flex-1 overflow-y-auto rounded-md px-2 text-sm"
      >
        <section v-for="release in releases" :key="release" class="mb-4">
          <h3 class="font-medium">{{ release }}</h3>
          <p class="text-muted-foreground">Fixes and small improvements.</p>
        </section>
      </div>
      <SheetFooter>
        <SheetClose v-bind="buttonAttrs()">Got it</SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
