<!-- A checkbox item in another component, handed a state that a button toggles from outside. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
  } from "../index.js";
  import ChildCheckbox from "./child-checkbox.svelte";

  let checked = $state(false);
</script>

<button type="button" onclick={() => (checked = !checked)}>External</button>
<DropdownMenuRoot defaultOpen modal={false}>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent aria-label="View">
        <ChildCheckbox {checked} />
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
