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
} from "@kimak/ui-react";

export default function DialogNoCloseButton() {
  return (
    <Dialog>
      <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Show notice</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Terms have changed</DialogTitle>
          <DialogDescription>
            We updated our terms of service. They apply from the first of next month.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose {...buttonAttrs()}>Got it</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
