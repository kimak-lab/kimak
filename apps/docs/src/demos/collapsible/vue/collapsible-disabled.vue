<script setup lang="ts">
import { ref } from "vue";
import {
  buttonAttrs,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Label,
  Switch,
} from "@kimak/ui-vue";

const locked = ref(true);
</script>

<template>
  <Collapsible :disabled="locked" default-open class="w-full max-w-sm">
    <CollapsibleTrigger v-bind="buttonAttrs({ variant: 'outline', size: 'sm' })">
      Billing details
    </CollapsibleTrigger>
    <CollapsibleContent>
      <p class="pt-2 text-sm text-muted-foreground">Invoices are sent to billing@example.com.</p>
    </CollapsibleContent>
  </Collapsible>
  <Label>
    <Switch v-model:checked="locked" />
    Locked
  </Label>
</template>
