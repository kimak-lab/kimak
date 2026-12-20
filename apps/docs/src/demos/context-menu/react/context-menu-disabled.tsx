import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@kimak/ui-react";

export default function ContextMenuDisabled() {
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger className="flex h-24 w-44 items-center justify-center rounded-lg border border-dashed text-sm">
          Kimak menu
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Notes" className="w-40">
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Paste</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <ContextMenu>
        <ContextMenuTrigger
          disabled
          className="flex h-24 w-44 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground"
        >
          Browser menu
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Notes">
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </>
  );
}
