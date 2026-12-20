<!-- `bind:checked`, `bind:value`, and `bind:open` (on the submenu) on variables that start
     undefined, with their values shown. -->
<script lang="ts">
  import {
    ContextMenuCheckboxItem,
    ContextMenuItem,
    ContextMenuItemIndicator,
    ContextMenuPortal,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubPositioner,
    ContextMenuSubTrigger,
  } from "../index.js";
  import Menu from "./menu.svelte";

  let { unset = true }: { unset?: boolean } = $props();
  // svelte-ignore state_referenced_locally
  let checked = $state<boolean | "indeterminate" | undefined>(unset ? undefined : false);
  // svelte-ignore state_referenced_locally
  let value = $state<string | undefined>(unset ? undefined : "small");
  // svelte-ignore state_referenced_locally
  let subOpen = $state<boolean | undefined>(unset ? undefined : false);
</script>

<Menu modal={false}>
  <ContextMenuCheckboxItem bind:checked>
    Toolbar
    <ContextMenuItemIndicator />
  </ContextMenuCheckboxItem>
  <ContextMenuRadioGroup bind:value>
    <ContextMenuRadioItem value="small">Small</ContextMenuRadioItem>
    <ContextMenuRadioItem value="large">Large</ContextMenuRadioItem>
  </ContextMenuRadioGroup>
  <ContextMenuSub bind:open={subOpen}>
    <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
    <ContextMenuPortal>
      <ContextMenuSubPositioner>
        <ContextMenuSubContent>
          <ContextMenuItem>Print</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSubPositioner>
    </ContextMenuPortal>
  </ContextMenuSub>
</Menu>
<output data-testid="checked">{String(checked)}</output>
<output data-testid="value">{String(value)}</output>
<output data-testid="sub-open">{String(subOpen)}</output>
