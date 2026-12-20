<script setup lang="ts">
import { ref } from "vue";
import {
  buttonAttrs,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@kimak/ui-vue";

const open = ref(false);

const links = [
  { href: "#home", label: "Home" },
  { href: "#projects", label: "Projects" },
  { href: "#team", label: "Team" },
  { href: "#settings", label: "Settings" },
];
</script>

<template>
  <Sheet v-model:open="open">
    <SheetTrigger v-bind="buttonAttrs({ variant: 'outline' })">Menu</SheetTrigger>
    <SheetContent side="left">
      <SheetHeader>
        <SheetTitle>Menu</SheetTitle>
        <SheetDescription>Go to another page.</SheetDescription>
      </SheetHeader>
      <nav aria-label="Main" class="grid gap-1 px-4">
        <a
          v-for="link in links"
          :key="link.href"
          :href="link.href"
          v-bind="buttonAttrs({ variant: 'ghost' })"
          class="justify-start"
          @click="open = false"
        >
          {{ link.label }}
        </a>
      </nav>
    </SheetContent>
  </Sheet>
</template>
