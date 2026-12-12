import { Field, FieldDescription, FieldLabel, Input } from "@kimak/ui-react";

export default function FieldStates() {
  return (
    <>
      <Field disabled className="max-w-sm">
        <FieldLabel>Username</FieldLabel>
        <Input defaultValue="ada" />
        <FieldDescription>Contact support to change your username.</FieldDescription>
      </Field>
      <Field readOnly className="max-w-sm">
        <FieldLabel>Account ID</FieldLabel>
        <Input defaultValue="acc_29f8k1" />
        <FieldDescription>Quote it when you contact support.</FieldDescription>
      </Field>
      <Field required className="max-w-sm">
        <FieldLabel>Full name</FieldLabel>
        <Input autoComplete="name" />
      </Field>
    </>
  );
}
