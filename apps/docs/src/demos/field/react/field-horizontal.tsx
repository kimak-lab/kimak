import { Checkbox, Field, FieldContent, FieldDescription, FieldLabel } from "@kimak/ui-react";

export default function FieldHorizontal() {
  return (
    <Field orientation="horizontal" className="max-w-sm">
      <Checkbox name="updates" />
      <FieldContent>
        <FieldLabel>Email me about product updates</FieldLabel>
        <FieldDescription>One email a month. Unsubscribe at any time.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
