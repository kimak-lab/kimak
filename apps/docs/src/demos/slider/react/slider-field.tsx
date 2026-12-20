import { Field, FieldDescription, FieldLabel, Slider } from "@kimak/ui-react";

export default function SliderField() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Volume</FieldLabel>
      <Slider name="volume" defaultValue={[50]} />
      <FieldDescription>Applies to every room.</FieldDescription>
    </Field>
  );
}
