<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  buttonAttrs,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@kimak/ui-vue";

const open = ref(false);
const items = ref(0);

function add() {
  items.value += 1;
  open.value = true;
}
</script>

<template>
  <Button variant="outline" @press="add">Add to cart</Button>
  <Sheet v-model:open="open">
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Your cart</SheetTitle>
        <SheetDescription>Review your items, then check out.</SheetDescription>
      </SheetHeader>
      <SheetFooter>
        <SheetClose v-bind="buttonAttrs()">Check out</SheetClose>
        <SheetClose v-bind="buttonAttrs({ variant: 'outline' })">Keep shopping</SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
  <p class="text-sm text-muted-foreground">
    The cart holds {{ items }} {{ items === 1 ? "item" : "items" }}. The sheet is
    {{ open ? "open" : "closed" }}.
  </p>
</template>
