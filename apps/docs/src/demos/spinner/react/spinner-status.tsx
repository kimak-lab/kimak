import { Spinner } from "@kimak/ui-react";

export default function SpinnerStatus() {
  return (
    <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner />
      Loading messages…
    </div>
  );
}
