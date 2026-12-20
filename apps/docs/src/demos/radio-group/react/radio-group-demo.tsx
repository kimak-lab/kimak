import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-react";

export default function RadioGroupDemo() {
  return (
    <RadioGroup aria-label="Density" defaultValue="comfortable">
      <Label>
        <RadioGroupItem value="default" />
        Default
      </Label>
      <Label>
        <RadioGroupItem value="comfortable" />
        Comfortable
      </Label>
      <Label>
        <RadioGroupItem value="compact" />
        Compact
      </Label>
    </RadioGroup>
  );
}
