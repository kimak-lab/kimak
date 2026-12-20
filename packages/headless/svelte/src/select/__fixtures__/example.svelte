<!-- A labelled select with a placeholder, a chevron slot, and six options: the second is
     disabled, the fourth and fifth are in a group named "Berries", and a separator sits before
     the group. A button follows the select, outside it. -->
<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    SelectContent,
    SelectGroup,
    SelectIcon,
    SelectLabel,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    type SelectRootProps,
    type SelectTriggerProps,
  } from "../index.js";
  import Option from "./option.svelte";

  let {
    forceMount = false,
    triggerProps = {},
    label = "Fruit",
    extra,
    id = "fruit",
    value = $bindable(),
    open = $bindable(),
    ...rootProps
  }: Omit<SelectRootProps, "children"> & {
    /** Keeps the positioner and the content mounted while closed. */
    forceMount?: boolean;
    /** Props of the trigger. */
    triggerProps?: Omit<SelectTriggerProps, "children">;
    /** The text of the label. `null` renders none (the trigger is then named by `aria-label`). */
    label?: string | null;
    /** Rendered inside the content after the last item. */
    extra?: Snippet;
  } = $props();
</script>

{#if label !== null}
  <label for={id}>{label}</label>
{/if}
<SelectRoot {id} bind:value bind:open {...rootProps}>
  <SelectTrigger {...triggerProps}>
    <SelectValue placeholder="Pick a fruit" />
    <SelectIcon />
  </SelectTrigger>
  <SelectPortal>
    <SelectPositioner {forceMount}>
      <SelectContent {forceMount}>
        <Option value="apple" label="Apple" />
        <Option value="banana" label="Banana" disabled />
        <Option value="cherry" label="Cherry" />
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Berries</SelectLabel>
          <Option value="blueberry" label="Blueberry" />
          <Option value="cranberry" label="Cranberry" />
        </SelectGroup>
        <Option value="plum" label="Plum" />
        {@render extra?.()}
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
<button type="button">Outside</button>
