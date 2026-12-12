import { Skeleton } from "@kimak/ui-react";

export default function SkeletonDemo() {
  return (
    <div aria-busy="true" className="flex items-center gap-4">
      <span className="sr-only">Loading profile…</span>
      <Skeleton className="size-12 rounded-full" />
      <div className="grid gap-2">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
  );
}
