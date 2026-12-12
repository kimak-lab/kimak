import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  Switch,
} from "@kimak/ui-react";

export default function SwitchField() {
  return (
    <Field orientation="horizontal" invalid required className="max-w-sm">
      <Switch name="two-factor" />
      <FieldContent>
        <FieldLabel>Two-factor authentication</FieldLabel>
        <FieldDescription>Ask for a code when you sign in on a new device.</FieldDescription>
        <FieldError>Turn on two-factor authentication to continue.</FieldError>
      </FieldContent>
    </Field>
  );
}
