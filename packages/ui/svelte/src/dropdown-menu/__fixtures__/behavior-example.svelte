<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
  } from "../index.js";

  let {
    onCheckedChange,
    onValueChange,
  }: { onCheckedChange: (checked: boolean) => void; onValueChange: (value: string) => void } =
    $props();
</script>

<DropdownMenu defaultOpen>
  <DropdownMenuContent aria-label="View">
    <DropdownMenuCheckboxItem checked={false} {onCheckedChange}>Toolbar</DropdownMenuCheckboxItem>
    <DropdownMenuRadioGroup value="a" {onValueChange}>
      <DropdownMenuRadioItem value="a">A</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="b">B</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </DropdownMenuContent>
</DropdownMenu>
