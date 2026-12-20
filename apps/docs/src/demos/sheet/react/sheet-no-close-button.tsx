import {
  buttonAttrs,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@kimak/ui-react";

export default function SheetNoCloseButton() {
  return (
    <Sheet>
      <SheetTrigger {...buttonAttrs({ variant: "outline" })}>Cookie settings</SheetTrigger>
      <SheetContent side="bottom" showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>Cookies</SheetTitle>
          <SheetDescription>
            We use one cookie to keep you signed in. Accept it or decline it.
          </SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose {...buttonAttrs()}>Accept</SheetClose>
          <SheetClose {...buttonAttrs({ variant: "outline" })}>Decline</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
