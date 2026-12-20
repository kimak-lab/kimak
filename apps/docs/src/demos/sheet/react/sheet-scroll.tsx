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

const releases = Array.from({ length: 20 }, (_, index) => `1.${20 - index}.0`);

export default function SheetScroll() {
  return (
    <Sheet>
      <SheetTrigger {...buttonAttrs({ variant: "outline" })}>Release notes</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Release notes</SheetTitle>
          <SheetDescription>
            The header and the footer stay in view while you scroll.
          </SheetDescription>
        </SheetHeader>
        <div
          role="region"
          aria-label="Release notes"
          tabIndex={0}
          className="mx-4 min-h-0 flex-1 overflow-y-auto rounded-md px-2 text-sm"
        >
          {releases.map((release) => (
            <section key={release} className="mb-4">
              <h3 className="font-medium">{release}</h3>
              <p className="text-muted-foreground">Fixes and small improvements.</p>
            </section>
          ))}
        </div>
        <SheetFooter>
          <SheetClose {...buttonAttrs()}>Got it</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
