<!-- `bind:open`, `bind:checked`, and `bind:value` through the sugar parts, on variables that
     start undefined. -->
<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
  } from "../index.js";

  let open = $state<boolean | undefined>(undefined);
  let checked = $state<boolean | "indeterminate" | undefined>(undefined);
  let value = $state<string | undefined>(undefined);
  let subOpen = $state<boolean | undefined>(undefined);
</script>

<DropdownMenu bind:open modal={false}>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuCheckboxItem bind:checked closeOnSelect={false}>Toolbar</DropdownMenuCheckboxItem>
    <DropdownMenuRadioGroup bind:value>
      <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
    <DropdownMenuSub bind:open={subOpen}>
      <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuRadioGroup value="x" aria-label="More">
          <DropdownMenuRadioItem value="x">X</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  </DropdownMenuContent>
</DropdownMenu>
<output data-testid="open">{String(open)}</output>
<output data-testid="checked">{String(checked)}</output>
<output data-testid="value">{String(value)}</output>
<output data-testid="sub-open">{String(subOpen)}</output>
