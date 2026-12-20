<!-- Consumer handlers on the area that report `currentTarget` and `target`: Svelte delegates
     `contextmenu`, `pointerdown`, `pointermove`, and `pointerup` to the root, and the area compares
     the target of the event with the element the handler was written on. -->
<script lang="ts">
  import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
    ContextMenuTrigger,
  } from "../index.js";

  let { onEvent }: { onEvent: (name: string, event: Event) => void } = $props();
  const report = (name: string) => (event: Event) => onEvent(name, event);
</script>

<ContextMenuRoot>
  <ContextMenuTrigger
    oncontextmenu={report("area:contextmenu")}
    onpointerdown={report("area:pointerdown")}
    onpointermove={report("area:pointermove")}
    onpointerup={report("area:pointerup")}
    onpointercancel={report("area:pointercancel")}
  >
    Area
    <span data-testid="inner">Inner</span>
  </ContextMenuTrigger>
  <ContextMenuPortal>
    <ContextMenuPositioner>
      <ContextMenuContent aria-label="Actions" oncontextmenu={report("content:contextmenu")}>
        <ContextMenuItem>Copy</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
</ContextMenuRoot>
