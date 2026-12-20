<!-- An item that re-renders the content: its click handler changes state the content shows. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
  } from "../index.js";

  let count = $state(0);
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent aria-label="Counter">
        <DropdownMenuItem closeOnSelect={false} onclick={() => (count += 1)}>
          Count {count}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
