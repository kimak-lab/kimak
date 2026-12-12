import { useId } from "react";
import { Label, Switch } from "@kimak/ui-react";

export default function SwitchLabel() {
  const id = useId();
  return (
    <>
      <Switch id={id} name="wifi" defaultChecked />
      <Label htmlFor={id}>Wi-Fi</Label>
    </>
  );
}
