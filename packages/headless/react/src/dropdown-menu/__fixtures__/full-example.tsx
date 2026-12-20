import {
  DropdownMenuArrow,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  type DropdownMenuRootProps,
} from "../index.js";

/**
 * A menu that renders every part of the anatomy at once (the arrow beside the content), mounted even while closed. A group with
 * a label holds two checkbox items (checked, indeterminate), a radio group holds a checked and a
 * disabled radio item, and a submenu holds one item.
 */
export function FullExample(props: Omit<DropdownMenuRootProps, "children">) {
  return (
    <DropdownMenuRoot {...props}>
      <DropdownMenuTrigger>View</DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuPositioner forceMount>
          <DropdownMenuContent forceMount>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Panels</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked>
                Toolbar
                <DropdownMenuItemIndicator forceMount />
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked="indeterminate">
                Status bar
                <DropdownMenuItemIndicator forceMount />
              </DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup value="small">
              <DropdownMenuRadioItem value="small">
                Small
                <DropdownMenuItemIndicator forceMount />
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="large" disabled>
                Large
                <DropdownMenuItemIndicator forceMount />
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuItem>
              Zoom in
              <DropdownMenuShortcut>⌘+</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Layout</DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubPositioner forceMount>
                  <DropdownMenuSubContent forceMount>
                    <DropdownMenuItem>Grid</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSubPositioner>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          </DropdownMenuContent>
          <DropdownMenuArrow />
        </DropdownMenuPositioner>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  );
}
