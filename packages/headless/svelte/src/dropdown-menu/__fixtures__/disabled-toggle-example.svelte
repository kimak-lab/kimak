<!-- An item whose `disabled` another item changes. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
  } from "../index.js";

  let disabled = $state(false);
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent aria-label="Letters">
        <DropdownMenuItem {disabled}>a</DropdownMenuItem>
        <DropdownMenuItem closeOnSelect={false} onclick={() => (disabled = true)}>
          Disable a
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
