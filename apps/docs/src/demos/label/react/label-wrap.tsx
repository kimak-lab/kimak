import { Label } from "@kimak/ui-react";

export default function LabelWrap() {
  return (
    <Label>
      <input type="checkbox" name="terms" className="size-4 accent-primary" />
      Accept the terms and conditions
    </Label>
  );
}
