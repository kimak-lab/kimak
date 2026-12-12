import { Field, FieldControl, FieldDescription, FieldLabel, inputAttrs } from "@kimak/ui-react";

export default function FieldCustomControl() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Country</FieldLabel>
      <FieldControl render={<select />} name="country" {...inputAttrs()}>
        <option value="id">Indonesia</option>
        <option value="jp">Japan</option>
        <option value="nl">Netherlands</option>
      </FieldControl>
      <FieldDescription>Used to calculate shipping.</FieldDescription>
    </Field>
  );
}
