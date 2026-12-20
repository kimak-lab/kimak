"use client";

import { useRef } from "react";
import {
  buttonAttrs,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  Input,
} from "@kimak/ui-react";

export default function DialogInitialFocus() {
  const email = useRef<HTMLInputElement>(null);

  return (
    <Dialog initialFocus={() => email.current}>
      <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Invite a teammate</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a teammate</DialogTitle>
          <DialogDescription>The name is filled in. The email needs you.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input defaultValue="Grace Hopper" autoComplete="off" />
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input ref={email} type="email" autoComplete="off" />
        </Field>
        <DialogFooter>
          <DialogClose {...buttonAttrs({ variant: "outline" })}>Cancel</DialogClose>
          <DialogClose {...buttonAttrs()}>Send invite</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
