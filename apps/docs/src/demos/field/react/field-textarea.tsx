import { Field, FieldDescription, FieldLabel, Textarea } from "@kimak/ui-react";

export default function FieldTextarea() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Bio</FieldLabel>
      <Textarea placeholder="Tell us a little about yourself" />
      <FieldDescription>Shown on your public profile.</FieldDescription>
    </Field>
  );
}
