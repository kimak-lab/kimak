import { useId } from "react";
import { Label, Slider } from "@kimak/ui-react";

export default function SliderStates() {
  const id = useId();

  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-3">
        <Label id={`${id}-disabled`}>Disabled</Label>
        <Slider aria-labelledby={`${id}-disabled`} defaultValue={[40]} disabled />
      </div>
      <div className="grid gap-3">
        <Label id={`${id}-readonly`}>Read-only</Label>
        <Slider aria-labelledby={`${id}-readonly`} defaultValue={[60]} readOnly />
      </div>
    </div>
  );
}
