import { Checkbox, Label } from "@kimak/ui-react";

export default function CheckboxDemo() {
  return (
    <Label>
      <Checkbox name="terms" defaultChecked />
      Accept the terms and conditions
    </Label>
  );
}
