import type { ReactNode } from "react";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  type DropdownMenuRootProps,
  type DropdownMenuSubProps,
} from "../index.js";

/** Props of {@link Example}. */
export interface ExampleProps extends Omit<DropdownMenuRootProps, "children"> {
  /** Called with the name of the item the user activated. */
  onAction?: (name: string) => void;
  /** Props of the "More" submenu. */
  subProps?: Omit<DropdownMenuSubProps, "children">;
  /** Keeps the positioners and contents mounted while closed. */
  forceMount?: boolean;
  /** Rendered inside the menu content after the last item. */
  extra?: ReactNode;
}

/**
 * A menu with a trigger, three items (the second disabled), a separator, a submenu with three
 * items (the second disabled), and a last item, followed by a button outside the menu.
 */
export function Example({ onAction, subProps, forceMount, extra, ...rootProps }: ExampleProps) {
  const act = (name: string) => () => onAction?.(name);
  return (
    <>
      <DropdownMenuRoot {...rootProps}>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuPositioner forceMount={forceMount}>
            <DropdownMenuContent forceMount={forceMount}>
              <DropdownMenuItem onClick={act("copy")}>Copy</DropdownMenuItem>
              <DropdownMenuItem disabled onClick={act("cut")}>
                Cut
              </DropdownMenuItem>
              <DropdownMenuItem onClick={act("paste")}>Paste</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuSub {...subProps}>
                <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubPositioner forceMount={forceMount}>
                    <DropdownMenuSubContent forceMount={forceMount}>
                      <DropdownMenuItem onClick={act("save-as")}>Save as</DropdownMenuItem>
                      <DropdownMenuItem disabled onClick={act("export")}>
                        Export
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={act("print")}>Print</DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSubPositioner>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuItem onClick={act("delete")}>Delete</DropdownMenuItem>
              {extra}
            </DropdownMenuContent>
          </DropdownMenuPositioner>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
      <button type="button">Outside</button>
    </>
  );
}

/** The trigger of {@link Example}. */
export const trigger = () => document.querySelector<HTMLElement>('[data-slot="trigger"]')!;
