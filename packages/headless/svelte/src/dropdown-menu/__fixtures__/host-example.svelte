<!-- Host attributes, refs, and handlers on the parts. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuTrigger,
  } from "../index.js";

  let {
    onTriggerRef,
    onContentRef,
    onclick,
  }: {
    onTriggerRef: (node: HTMLElement | null) => void;
    onContentRef: (node: HTMLElement | null) => void;
    onclick: () => void;
  } = $props();
</script>

<DropdownMenuRoot>
  <DropdownMenuTrigger ref={onTriggerRef} class="trigger" {onclick}>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner class="positioner">
      <DropdownMenuContent ref={onContentRef} class="content" data-extra="">
        <DropdownMenuItem class="item">Copy</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
