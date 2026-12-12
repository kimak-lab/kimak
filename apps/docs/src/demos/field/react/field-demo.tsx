import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@kimak/ui-react";

export default function FieldDemo() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" autoComplete="email" placeholder="name@example.com" />
      <FieldDescription>We send your receipts to this address.</FieldDescription>
      <FieldError>Enter an email address like name@example.com.</FieldError>
    </Field>
  );
}
