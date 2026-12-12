import { Label, Switch } from "@kimak/ui-react";

export default function SwitchStates() {
  return (
    <>
      <Label>
        <Switch name="sync" disabled />
        Sync contacts
      </Label>
      <Label>
        <Switch name="backup" defaultChecked readOnly />
        Backup enabled by your administrator
      </Label>
    </>
  );
}
