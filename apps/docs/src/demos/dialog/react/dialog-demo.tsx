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

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Edit profile</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Change how others see you. Save when you are done.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input defaultValue="Ada Lovelace" autoComplete="name" />
        </Field>
        <DialogFooter>
          <DialogClose {...buttonAttrs({ variant: "outline" })}>Cancel</DialogClose>
          <DialogClose {...buttonAttrs()}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
