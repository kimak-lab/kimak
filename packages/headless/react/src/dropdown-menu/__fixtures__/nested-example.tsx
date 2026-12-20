import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  type DropdownMenuRootProps,
  type DropdownMenuSubProps,
} from "../index.js";

/** Props of {@link NestedExample}. */
export interface NestedExampleProps extends Omit<DropdownMenuRootProps, "children"> {
  /** Called with the name of the item the user activated. */
  onAction?: (name: string) => void;
  /** Props of the "More" submenu. */
  moreProps?: Omit<DropdownMenuSubProps, "children">;
  /** Props of the "Export" submenu inside "More". */
  exportProps?: Omit<DropdownMenuSubProps, "children">;
  /** Disables the "Share" sub trigger. */
  shareDisabled?: boolean;
}

/**
 * A menu with two sibling submenus ("More" and "Share") and, inside "More", a second level
 * ("Export"):
 *
 * - Actions: Copy, More, Share, Delete
 * - More: Save as, Export, Print
 * - Export: PDF, PNG
 * - Share: Email
 */
export function NestedExample({
  onAction,
  moreProps,
  exportProps,
  shareDisabled,
  ...rootProps
}: NestedExampleProps) {
  const act = (name: string) => () => onAction?.(name);
  return (
    <>
      <DropdownMenuRoot {...rootProps}>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuPositioner>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={act("copy")}>Copy</DropdownMenuItem>
              <DropdownMenuSub {...moreProps}>
                <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubPositioner>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={act("save-as")}>Save as</DropdownMenuItem>
                      <DropdownMenuSub {...exportProps}>
                        <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                          <DropdownMenuSubPositioner>
                            <DropdownMenuSubContent>
                              <DropdownMenuItem onClick={act("pdf")}>PDF</DropdownMenuItem>
                              <DropdownMenuItem onClick={act("png")}>PNG</DropdownMenuItem>
                            </DropdownMenuSubContent>
                          </DropdownMenuSubPositioner>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                      <DropdownMenuItem onClick={act("print")}>Print</DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSubPositioner>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger disabled={shareDisabled}>Share</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubPositioner>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={act("email")}>Email</DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSubPositioner>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuItem onClick={act("delete")}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenuPositioner>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
      <button type="button">Outside</button>
    </>
  );
}
