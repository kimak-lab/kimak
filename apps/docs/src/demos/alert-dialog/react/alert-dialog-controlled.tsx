"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
} from "@kimak/ui-react";

export default function AlertDialogControlled() {
  const [open, setOpen] = useState(false);
  const [removed, setRemoved] = useState(0);

  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Remove file
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this file?</AlertDialogTitle>
            <AlertDialogDescription>
              The file moves to the trash. You can restore it for 30 days.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep file</AlertDialogCancel>
            <AlertDialogAction onClick={() => setRemoved(removed + 1)}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-sm text-muted-foreground">
        Files removed: {removed}. The dialog is {open ? "open" : "closed"}.
      </p>
    </>
  );
}
