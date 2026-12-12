import { useId } from "react";
import { Checkbox, Label } from "@kimak/ui-react";

export default function CheckboxLabel() {
  const id = useId();
  return (
    <>
      <Checkbox id={id} name="updates" />
      <Label htmlFor={id}>Email me about product updates</Label>
    </>
  );
}
