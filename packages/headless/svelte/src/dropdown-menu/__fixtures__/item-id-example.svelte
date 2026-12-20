<!-- An item that is given its id. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
  } from "../index.js";
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent>
        <DropdownMenuItem id="copy-item">Copy</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
