import { Label, Switch } from "@kimak/ui-react";

export default function SwitchSizes() {
  return (
    <>
      <Label>
        <Switch size="sm" defaultChecked />
        Small
      </Label>
      <Label>
        <Switch size="md" defaultChecked />
        Medium
      </Label>
    </>
  );
}
