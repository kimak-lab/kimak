<script lang="ts">
  import {
    buttonAttrs,
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    Field,
    FieldLabel,
    Input,
  } from "@kimak/ui-svelte";
</script>

<Collapsible class="w-full max-w-sm">
  <CollapsibleTrigger {...buttonAttrs({ variant: "outline", size: "sm" })}>
    Add a note
  </CollapsibleTrigger>
  <CollapsibleContent forceMount>
    <Field class="pt-2">
      <FieldLabel>Note</FieldLabel>
      <Input name="note" placeholder="Type, close, open again" />
    </Field>
  </CollapsibleContent>
</Collapsible>
