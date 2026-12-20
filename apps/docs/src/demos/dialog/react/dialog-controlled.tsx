"use client";

import { useState } from "react";
import {
  Button,
  buttonAttrs,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@kimak/ui-react";

export default function DialogControlled() {
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Archive project</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Archive this project?</DialogTitle>
            <DialogDescription>You can restore it from the archive at any time.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose {...buttonAttrs({ variant: "outline" })}>Cancel</DialogClose>
            <Button
              onClick={() => {
                setArchived(true);
                setOpen(false);
              }}
            >
              Archive
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p className="text-sm text-muted-foreground">
        The project is {archived ? "archived" : "active"}. The dialog is {open ? "open" : "closed"}.
      </p>
    </>
  );
}
