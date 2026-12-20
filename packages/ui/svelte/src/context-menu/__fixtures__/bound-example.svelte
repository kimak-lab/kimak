<!-- `bind:checked`, `bind:value`, and `bind:open` (on the submenu) through the sugar parts, on
     variables that start undefined. -->
<script lang="ts">
  import {
    ContextMenu,
    ContextMenuCheckboxItem,
    ContextMenuContent,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
  } from "../index.js";

  let checked = $state<boolean | "indeterminate" | undefined>(undefined);
  let value = $state<string | undefined>(undefined);
  let subOpen = $state<boolean | undefined>(undefined);
</script>

<ContextMenu modal={false}>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuContent aria-label="Actions">
    <ContextMenuCheckboxItem bind:checked closeOnSelect={false}>Toolbar</ContextMenuCheckboxItem>
    <ContextMenuRadioGroup bind:value>
      <ContextMenuRadioItem value="small">Small</ContextMenuRadioItem>
      <ContextMenuRadioItem value="large">Large</ContextMenuRadioItem>
    </ContextMenuRadioGroup>
    <ContextMenuSub bind:open={subOpen}>
      <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
      <ContextMenuSubContent>
        <ContextMenuRadioGroup value="x" aria-label="More">
          <ContextMenuRadioItem value="x">X</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuSubContent>
    </ContextMenuSub>
  </ContextMenuContent>
</ContextMenu>
<output data-testid="checked">{String(checked)}</output>
<output data-testid="value">{String(value)}</output>
<output data-testid="sub-open">{String(subOpen)}</output>
