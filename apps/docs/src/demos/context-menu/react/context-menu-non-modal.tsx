"use client";

import { useState } from "react";
import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@kimak/ui-react";

export default function ContextMenuNonModal() {
  const [count, setCount] = useState(0);

  return (
    <>
      <ContextMenu modal={false}>
        <ContextMenuTrigger className="flex h-24 w-44 items-center justify-center rounded-lg border border-dashed text-sm">
          Right click here
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Note" className="w-40">
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Paste</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <Button variant="outline" onPress={() => setCount(count + 1)}>
        Pressed {count} times
      </Button>
    </>
  );
}
