import { Field, FieldLabel, Input } from "@kimak/ui-react";

export default function InputTypes() {
  return (
    <>
      <Field className="max-w-sm">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" autoComplete="email" placeholder="name@example.com" />
      </Field>
      <Field className="max-w-sm">
        <FieldLabel>Password</FieldLabel>
        <Input type="password" autoComplete="current-password" />
      </Field>
      <Field className="max-w-sm">
        <FieldLabel>Picture</FieldLabel>
        <Input type="file" accept="image/*" />
      </Field>
    </>
  );
}
