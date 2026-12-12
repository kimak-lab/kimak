import { Checkbox, Label } from "@kimak/ui-react";

export default function CheckboxStates() {
  return (
    <>
      <Label>
        <Checkbox name="sync" disabled />
        Sync contacts
      </Label>
      <Label>
        <Checkbox name="terms" defaultChecked readOnly />
        Terms accepted
      </Label>
    </>
  );
}
