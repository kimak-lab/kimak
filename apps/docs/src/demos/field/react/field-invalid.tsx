import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@kimak/ui-react";

export default function FieldInvalid() {
  return (
    <Field invalid className="max-w-sm">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" autoComplete="email" defaultValue="ada.example.com" />
      <FieldDescription>We send your receipts to this address.</FieldDescription>
      <FieldError>Enter an email address like name@example.com.</FieldError>
    </Field>
  );
}
