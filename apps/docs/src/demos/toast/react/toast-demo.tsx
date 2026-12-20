"use client";

import { Button, toast, Toaster } from "@kimak/ui-react";

export default function ToastDemo() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          toast({ title: "Event created", description: "Friday, January 8 at 9:00 AM" })
        }
      >
        Show toast
      </Button>
      <Toaster />
    </>
  );
}
