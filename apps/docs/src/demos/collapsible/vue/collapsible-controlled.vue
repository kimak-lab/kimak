<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  buttonAttrs,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@kimak/ui-vue";

const open = ref(false);
</script>

<template>
  <Collapsible v-model:open="open" class="w-full max-w-sm">
    <CollapsibleTrigger v-bind="buttonAttrs({ variant: 'outline', size: 'sm' })">
      {{ open ? "Hide details" : "Show details" }}
    </CollapsibleTrigger>
    <CollapsibleContent>
      <p class="pt-2 text-sm text-muted-foreground">
        Your plan renews on the first day of each month.
      </p>
    </CollapsibleContent>
  </Collapsible>
  <Button variant="ghost" size="sm" @click="open = false">Close from outside</Button>
  <p class="text-sm text-muted-foreground">The details are {{ open ? "open" : "closed" }}.</p>
</template>
