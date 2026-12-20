import { useId } from "react";
import { Progress } from "@kimak/ui-react";

export default function ProgressLabelled() {
  const labelId = useId();
  return (
    <div className="grid w-60 gap-2 text-sm">
      <div className="flex justify-between">
        <span id={labelId}>Storage used</span>
        <span className="text-muted-foreground tabular-nums">64%</span>
      </div>
      <Progress value={64} aria-labelledby={labelId} />
    </div>
  );
}
