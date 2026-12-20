import { useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";
import {
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@kimak/ui-react";
import {
  getIconLibrary,
  getServerIconLibrary,
  ICON_LIBRARIES,
  iconLibraries,
  isIconLibrary,
  setIconLibrary,
  subscribeIconLibrary,
} from "../lib/icon-libraries";

/** The icon library menu: a Kimak Dropdown Menu with radio items, shared by every copy on the page. */
export function IconLibraryPicker({ align = "end" }: { align?: "start" | "center" | "end" }) {
  const current = useSyncExternalStore(subscribeIconLibrary, getIconLibrary, getServerIconLibrary);
  const label = iconLibraries[current].label;

  return (
    <DropdownMenu align={align}>
      <DropdownMenuTrigger
        {...buttonAttrs({ variant: "outline", size: "sm" })}
        aria-label={`Icon library: ${label}`}
        title="Icon library"
      >
        {/* Every label is rendered; `html[data-icon-library]` CSS shows the active one before hydrate. */}
        {ICON_LIBRARIES.map((library) => (
          <span key={library} data-icon-lib={library}>
            {iconLibraries[library].label}
          </span>
        ))}
        <ChevronDown data-icon="inline-end" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label="Icon library" className="w-48">
        <DropdownMenuRadioGroup
          value={current}
          onValueChange={(value) => {
            if (isIconLibrary(value)) setIconLibrary(value);
          }}
        >
          {ICON_LIBRARIES.map((library) => (
            <DropdownMenuRadioItem key={library} value={library}>
              {iconLibraries[library].label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
