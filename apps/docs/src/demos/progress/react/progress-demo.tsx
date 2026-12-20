import { Progress } from "@kimak/ui-react";

export default function ProgressDemo() {
  return (
    <>
      <Progress value={42} aria-label="Uploading photos" className="w-60" />
      <span className="text-sm tabular-nums">42%</span>
    </>
  );
}
