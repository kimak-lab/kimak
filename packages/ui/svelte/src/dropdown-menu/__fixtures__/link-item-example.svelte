<script lang="ts">
  import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from "../index.js";
</script>

<DropdownMenu defaultOpen>
  <DropdownMenuContent aria-label="Actions">
    <DropdownMenuItem as="a" href="/docs" variant="destructive">Docs</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
