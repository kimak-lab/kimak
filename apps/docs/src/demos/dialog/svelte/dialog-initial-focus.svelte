<script lang="ts">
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
  } from "@kimak/ui-svelte";
  import type { Attachment } from "svelte/attachments";

  let email: HTMLInputElement | null = null;

  const emailRef: Attachment<HTMLInputElement> = (node) => {
    email = node;
    return () => (email = null);
  };
</script>

<Dialog initialFocus={() => email}>
  <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Invite a teammate</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Invite a teammate</DialogTitle>
      <DialogDescription>The name is filled in. The email needs you.</DialogDescription>
    </DialogHeader>
    <Field>
      <FieldLabel>Name</FieldLabel>
      <Input value="Grace Hopper" autocomplete="off" />
    </Field>
    <Field>
      <FieldLabel>Email</FieldLabel>
      <Input {@attach emailRef} type="email" autocomplete="off" />
    </Field>
    <DialogFooter>
      <DialogClose {...buttonAttrs({ variant: "outline" })}>Cancel</DialogClose>
      <DialogClose {...buttonAttrs()}>Send invite</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
