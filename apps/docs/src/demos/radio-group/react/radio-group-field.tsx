import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Label,
  RadioGroup,
  RadioGroupItem,
} from "@kimak/ui-react";

export default function RadioGroupField() {
  return (
    <Field invalid required className="max-w-sm">
      <FieldLabel>Delivery speed</FieldLabel>
      <RadioGroup name="delivery">
        <Label>
          <RadioGroupItem value="standard" />
          Standard
        </Label>
        <Label>
          <RadioGroupItem value="express" />
          Express
        </Label>
      </RadioGroup>
      <FieldDescription>Express orders ship the same day.</FieldDescription>
      <FieldError>Choose a delivery speed to continue.</FieldError>
    </Field>
  );
}
