"use client";

import { useEffect, useState } from "react";
import { Button, Progress } from "@kimak/ui-react";

export default function ProgressAnimated() {
  const [value, setValue] = useState(0);
  const complete = value >= 100;

  useEffect(() => {
    if (complete) return;
    const timer = setTimeout(() => setValue((current) => current + 10), 400);
    return () => clearTimeout(timer);
  }, [value, complete]);

  return (
    <>
      <Progress value={value} aria-label="Uploading photos" className="w-60" />
      <span className="w-10 text-sm tabular-nums">{value}%</span>
      <span role="status" className="sr-only">
        {complete ? "Upload complete" : ""}
      </span>
      <Button variant="outline" size="sm" onClick={() => setValue(0)}>
        Restart
      </Button>
    </>
  );
}
