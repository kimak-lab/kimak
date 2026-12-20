<!-- The service each menu level hands its parts, read through `useContextMenuService`. -->
<script lang="ts">
  import type { DropdownMenuService } from "@kimak/core";
  import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
    ContextMenuSub,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
  } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let {
    onService,
    onSubService,
  }: {
    onService: (service: DropdownMenuService) => void;
    onSubService: (service: DropdownMenuService) => void;
  } = $props();
</script>

<ContextMenuRoot>
  <ServiceProbe {onService} />
  <ContextMenuTrigger>Area</ContextMenuTrigger>
  <ContextMenuPortal>
    <ContextMenuPositioner>
      <ContextMenuContent aria-label="Actions">
        <ContextMenuItem>Copy</ContextMenuItem>
        <ContextMenuSub>
          <ServiceProbe onService={onSubService} />
          <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
</ContextMenuRoot>
