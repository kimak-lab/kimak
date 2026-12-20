<script lang="ts">
  import type { DropdownMenuService } from "@kimak/core";
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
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

<DropdownMenuRoot defaultOpen>
  <ServiceProbe {onService} />
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent>
        <DropdownMenuItem>Copy</DropdownMenuItem>
        <DropdownMenuSub>
          <ServiceProbe onService={onSubService} />
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
