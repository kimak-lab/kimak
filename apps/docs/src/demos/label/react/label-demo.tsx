import { useId } from "react";
import { Input, Label } from "@kimak/ui-react";

export default function LabelDemo() {
  const id = useId();
  return (
    <>
      <Label htmlFor={id}>Email</Label>
      <Input id={id} type="email" autoComplete="email" className="max-w-xs" />
    </>
  );
}
