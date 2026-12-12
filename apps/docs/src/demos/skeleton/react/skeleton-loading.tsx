"use client";

import { useEffect, useState } from "react";
import { Button, Skeleton } from "@kimak/ui-react";

export default function SkeletonLoading() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <>
      <section aria-label="Profile" aria-busy={loading} className="grid w-56 gap-2 text-sm">
        {loading ? (
          <>
            <span className="sr-only">Loading profile…</span>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-48" />
          </>
        ) : (
          <>
            <p className="font-medium">Ada Lovelace</p>
            <p className="text-muted-foreground">ada@example.com</p>
          </>
        )}
      </section>
      <Button variant="outline" size="sm" disabled={loading} onClick={() => setLoading(true)}>
        Reload
      </Button>
    </>
  );
}
