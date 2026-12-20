import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import {
  buttonAttrs,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@kimak/ui-react";
import { chromeIdleVariant } from "../lib/chrome";
import { DocsNav, type DocsNavGroup } from "./DocsNav";
import { FrameworkPicker } from "./FrameworkPicker";
import { IconLibraryPicker } from "./IconLibraryPicker";

/** Mirrors `--breakpoint-nav` in global.css: below it the sidebar is this sheet. */
const DRAWER_QUERY = "(width < 53.75rem)";

interface MobileNavProps {
  groups: readonly DocsNavGroup[];
  current: string;
}

/**
 * The docs navigation below the nav breakpoint: a Kimak Sheet from the start side with the
 * framework and icon library menus and the page list. The Sheet owns the modal behavior: focus
 * trap, inert page, scroll lock, Escape, and focus back on the trigger.
 */
export function MobileNav({ groups, current }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Widening the window past the breakpoint shows the sidebar again: the sheet closes.
  useEffect(() => {
    const query = window.matchMedia(DRAWER_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      initialFocus={() =>
        navRef.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null
      }
    >
      <SheetTrigger
        {...buttonAttrs({ variant: chromeIdleVariant, size: "icon-sm" })}
        aria-label="Docs navigation"
      >
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(18rem,86vw)] gap-0 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Docs</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-3 border-b border-border px-4 pb-[1.35rem]">
          <FrameworkPicker />
          <div className="flex flex-col items-start gap-2">
            <span className="text-[0.8rem] text-muted-foreground" aria-hidden="true">
              Icon library
            </span>
            <IconLibraryPicker align="start" />
          </div>
        </div>
        <div className="px-3 pt-[1.35rem] pb-8">
          <DocsNav
            ref={navRef}
            groups={groups}
            current={current}
            idPrefix="sheet-nav"
            onNavigate={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
