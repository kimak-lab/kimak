import {
  buttonAttrs,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldLabel,
  Input,
} from "@kimak/ui-react";

export default function CollapsibleForceMount() {
  return (
    <Collapsible className="w-full max-w-sm">
      <CollapsibleTrigger {...buttonAttrs({ variant: "outline", size: "sm" })}>
        Add a note
      </CollapsibleTrigger>
      <CollapsibleContent forceMount>
        <Field className="pt-2">
          <FieldLabel>Note</FieldLabel>
          <Input name="note" placeholder="Type, close, open again" />
        </Field>
      </CollapsibleContent>
    </Collapsible>
  );
}
