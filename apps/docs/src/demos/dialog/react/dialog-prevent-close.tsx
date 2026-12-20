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

export default function DialogPreventClose() {
  return (
    <Dialog closeOnEscape={false} closeOnInteractOutside={false}>
      <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Finish setup</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Name your workspace</DialogTitle>
          <DialogDescription>
            Escape and a click outside do not close this step. Use a button.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Workspace name</FieldLabel>
          <Input placeholder="Acme" />
        </Field>
        <DialogFooter>
          <DialogClose {...buttonAttrs({ variant: "outline" })}>Skip for now</DialogClose>
          <DialogClose {...buttonAttrs()}>Continue</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
