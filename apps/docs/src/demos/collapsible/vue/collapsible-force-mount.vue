<script setup lang="ts">
import {
  buttonAttrs,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldLabel,
  Input,
} from "@kimak/ui-vue";
</script>

<template>
  <Collapsible class="w-full max-w-sm">
    <CollapsibleTrigger v-bind="buttonAttrs({ variant: 'outline', size: 'sm' })">
      Add a note
    </CollapsibleTrigger>
    <CollapsibleContent force-mount>
      <Field class="pt-2">
        <FieldLabel>Note</FieldLabel>
        <Input name="note" placeholder="Type, close, open again" />
      </Field>
    </CollapsibleContent>
  </Collapsible>
</template>
