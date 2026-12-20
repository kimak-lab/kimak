import type { ComponentProps, ReactNode } from "react";
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  type ContextMenuRootProps,
  type ContextMenuSubProps,
} from "../index.js";

/** Props of {@link Example}. */
export interface ExampleProps extends Omit<ContextMenuRootProps, "children"> {
  /** Called with the name of the item the user activated. */
  onAction?: (name: string) => void;
  /** Props of the "More" submenu. */
  subProps?: Omit<ContextMenuSubProps, "children">;
  /** Props of the area. */
  areaProps?: ComponentProps<typeof ContextMenuTrigger>;
  /** Keeps the positioners and contents mounted while closed. */
  forceMount?: boolean;
  /** Rendered inside the area, after its text. */
  inside?: ReactNode;
  /** Rendered inside the menu content after the last item. */
  extra?: ReactNode;
}

/**
 * An area with a context menu: three items (the second disabled), a separator, a submenu with
 * three items (the second disabled), and a last item, followed by a button outside the area.
 */
export function Example({
  onAction,
  subProps,
  areaProps,
  forceMount,
  inside,
  extra,
  ...rootProps
}: ExampleProps) {
  const act = (name: string) => () => onAction?.(name);
  return (
    <>
      <ContextMenuRoot {...rootProps}>
        <ContextMenuTrigger {...areaProps}>
          Right click here
          {inside}
        </ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuPositioner forceMount={forceMount}>
            <ContextMenuContent aria-label="Actions" forceMount={forceMount}>
              <ContextMenuItem onClick={act("copy")}>Copy</ContextMenuItem>
              <ContextMenuItem disabled onClick={act("cut")}>
                Cut
              </ContextMenuItem>
              <ContextMenuItem onClick={act("paste")}>Paste</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuSub {...subProps}>
                <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
                <ContextMenuPortal>
                  <ContextMenuSubPositioner forceMount={forceMount}>
                    <ContextMenuSubContent forceMount={forceMount}>
                      <ContextMenuItem onClick={act("save-as")}>Save as</ContextMenuItem>
                      <ContextMenuItem disabled onClick={act("export")}>
                        Export
                      </ContextMenuItem>
                      <ContextMenuItem onClick={act("print")}>Print</ContextMenuItem>
                    </ContextMenuSubContent>
                  </ContextMenuSubPositioner>
                </ContextMenuPortal>
              </ContextMenuSub>
              <ContextMenuItem onClick={act("delete")}>Delete</ContextMenuItem>
              {extra}
            </ContextMenuContent>
          </ContextMenuPositioner>
        </ContextMenuPortal>
      </ContextMenuRoot>
      <button type="button">Outside</button>
    </>
  );
}

/** The area of {@link Example}. */
export const area = () => document.querySelector<HTMLElement>('[data-slot="trigger"]')!;
