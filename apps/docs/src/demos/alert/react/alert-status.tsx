"use client";

import { useState } from "react";
import { Alert, AlertTitle, Button } from "@kimak/ui-react";

export default function AlertStatus() {
  const [savedAt, setSavedAt] = useState<string>();
  const message = savedAt ? `Draft saved at ${savedAt}.` : "Your draft is not saved yet.";
  const save = () =>
    setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

  return (
    <>
      <Button variant="outline" onClick={save}>
        Save draft
      </Button>
      <Alert role="status">
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    </>
  );
}
