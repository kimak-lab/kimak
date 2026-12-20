<!-- An item composed onto a link with `as="a"`. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuTrigger,
  } from "../index.js";

  let { onclick, disabled = false }: { onclick: (event: MouseEvent) => void; disabled?: boolean } =
    $props();
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent aria-label="Actions">
        <DropdownMenuItem as="a" href="/docs" {disabled} {onclick}>Docs</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
