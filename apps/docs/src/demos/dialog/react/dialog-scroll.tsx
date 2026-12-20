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

const sections = Array.from({ length: 12 }, (_, index) => index + 1);

export default function DialogScroll() {
  return (
    <Dialog>
      <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Read the terms</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Terms of service</DialogTitle>
          <DialogDescription>Scroll to read all twelve sections.</DialogDescription>
        </DialogHeader>
        <div
          role="region"
          aria-label="Terms of service"
          tabIndex={0}
          className="max-h-60 overflow-y-auto rounded-md p-2 text-sm"
        >
          {sections.map((section) => (
            <p key={section} className="mb-3">
              {section}. You keep ownership of what you create. We store it only to run the service
              for you, and we remove it within thirty days after you delete your account.
            </p>
          ))}
        </div>
        <DialogFooter>
          <DialogClose {...buttonAttrs()}>Accept</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
