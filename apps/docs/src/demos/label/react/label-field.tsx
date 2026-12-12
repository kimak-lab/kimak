import { Field, FieldDescription, FieldLabel, Input } from "@kimak/ui-react";

export default function LabelField() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Display name</FieldLabel>
      <Input autoComplete="nickname" />
      <FieldDescription>Shown next to your comments.</FieldDescription>
    </Field>
  );
}
