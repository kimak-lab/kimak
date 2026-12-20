<!-- A flat list of items, checkbox items, and radio items, in order. -->
<script lang="ts">
  import {
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
  } from "../index.js";
  import Menu from "./menu.svelte";

  let {
    entries,
  }: {
    entries: {
      label: string;
      kind?: "item" | "checkbox" | "radio";
      disabled?: boolean;
      textValue?: string;
    }[];
  } = $props();
</script>

<Menu>
  {#each entries as entry (entry.label)}
    {#if entry.kind === "checkbox"}
      <DropdownMenuCheckboxItem checked disabled={entry.disabled} textValue={entry.textValue}>
        {entry.label}
      </DropdownMenuCheckboxItem>
    {:else if entry.kind === "radio"}
      <DropdownMenuRadioGroup value={entry.label}>
        <DropdownMenuRadioItem
          value={entry.label}
          disabled={entry.disabled}
          textValue={entry.textValue}
        >
          {entry.label}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    {:else}
      <DropdownMenuItem disabled={entry.disabled} textValue={entry.textValue}>
        {entry.label}
      </DropdownMenuItem>
    {/if}
  {/each}
</Menu>
