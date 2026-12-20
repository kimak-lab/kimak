import { Progress } from "@kimak/ui-react";

export default function ProgressSizes() {
  return (
    <div className="grid w-60 gap-4">
      <Progress value={60} size="sm" aria-label="Small bar" />
      <Progress value={60} size="md" aria-label="Medium bar" />
    </div>
  );
}
