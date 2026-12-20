import { Progress } from "@kimak/ui-react";

export default function ProgressCustomColor() {
  return (
    <Progress
      value={72}
      aria-label="Battery"
      className="w-60 *:data-[slot=indicator]:bg-emerald-500"
    />
  );
}
