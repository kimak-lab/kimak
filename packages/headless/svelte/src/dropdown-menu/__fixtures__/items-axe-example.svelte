<!-- Checkbox items, radio items, groups, and separators. -->
<script lang="ts">
  import {
    DropdownMenuCheckboxItem,
    DropdownMenuGroup,
    DropdownMenuItemIndicator,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
  } from "../index.js";
  import Menu from "./menu.svelte";
</script>

<Menu>
  <DropdownMenuGroup>
    <DropdownMenuLabel>Panels</DropdownMenuLabel>
    <DropdownMenuCheckboxItem checked>
      Toolbar
      <DropdownMenuItemIndicator />
    </DropdownMenuCheckboxItem>
  </DropdownMenuGroup>
  <DropdownMenuSeparator />
  <DropdownMenuRadioGroup value="a" aria-label="Size">
    <DropdownMenuRadioItem value="a">
      Small
      <DropdownMenuItemIndicator />
    </DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="b" disabled>Large</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</Menu>
