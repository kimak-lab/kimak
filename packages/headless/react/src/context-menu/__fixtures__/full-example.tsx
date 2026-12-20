import {
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  type ContextMenuRootProps,
} from "../index.js";

/**
 * A menu that renders every part of the anatomy at once, mounted even while closed. A group with
 * a label holds two checkbox items (checked, indeterminate), a radio group holds a checked and a
 * disabled radio item, and a submenu holds one item.
 */
export function FullExample(props: Omit<ContextMenuRootProps, "children">) {
  return (
    <ContextMenuRoot {...props}>
      <ContextMenuTrigger>Canvas</ContextMenuTrigger>
      <ContextMenuPortal>
        <ContextMenuPositioner forceMount>
          <ContextMenuContent aria-label="View" forceMount>
            <ContextMenuGroup>
              <ContextMenuLabel>Panels</ContextMenuLabel>
              <ContextMenuCheckboxItem checked>
                Toolbar
                <ContextMenuItemIndicator forceMount />
              </ContextMenuCheckboxItem>
              <ContextMenuCheckboxItem checked="indeterminate">
                Status bar
                <ContextMenuItemIndicator forceMount />
              </ContextMenuCheckboxItem>
            </ContextMenuGroup>
            <ContextMenuSeparator />
            <ContextMenuRadioGroup value="small">
              <ContextMenuRadioItem value="small">
                Small
                <ContextMenuItemIndicator forceMount />
              </ContextMenuRadioItem>
              <ContextMenuRadioItem value="large" disabled>
                Large
                <ContextMenuItemIndicator forceMount />
              </ContextMenuRadioItem>
            </ContextMenuRadioGroup>
            <ContextMenuItem>
              Zoom in
              <ContextMenuShortcut>⌘+</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuSub>
              <ContextMenuSubTrigger>Layout</ContextMenuSubTrigger>
              <ContextMenuPortal>
                <ContextMenuSubPositioner forceMount>
                  <ContextMenuSubContent forceMount>
                    <ContextMenuItem>Grid</ContextMenuItem>
                  </ContextMenuSubContent>
                </ContextMenuSubPositioner>
              </ContextMenuPortal>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenuPositioner>
      </ContextMenuPortal>
    </ContextMenuRoot>
  );
}
