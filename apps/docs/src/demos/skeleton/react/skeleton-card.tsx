import { Card, CardContent, CardHeader, Skeleton } from "@kimak/ui-react";

export default function SkeletonCard() {
  return (
    <Card aria-busy="true" className="w-80">
      <span className="sr-only">Loading post…</span>
      <CardHeader>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="aspect-video w-full" />
      </CardContent>
    </Card>
  );
}
