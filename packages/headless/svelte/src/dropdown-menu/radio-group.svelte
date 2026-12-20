<!--
  @component
  The `role="group"` `<div>` around radio items. The radio item whose `value` equals the group's
  `value` is checked, and activating another one reports its value through `onValueChange`.
  Supports `bind:value` next to `onValueChange`; a plain `value={x}` without `bind:` is one-way.
  Name the group with a `DropdownMenuLabel` inside a `DropdownMenuGroup`, or with `aria-label`.

  It provides the value and the callback to its items as getters and a function that never
  changes, so an inline `onValueChange` does not re-derive the items.
-->
<script lang="ts">
  import { connectDropdownMenu } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { provideDropdownMenuRadioGroupContext, useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuRadioGroupProps } from "./types.js";

  let {
    children,
    as = "div",
    value = $bindable(),
    onValueChange,
    ...rest
  }: DropdownMenuRadioGroupProps = $props();
  const { service, getVariant } = useDropdownMenuContext();

  // Always written back, so `bind:value` also works on a variable that starts undefined. The
  // function reads the latest `onValueChange` when it runs, and its identity never changes.
  provideDropdownMenuRadioGroupContext({
    getValue: () => value,
    onValueChange: (next) => {
      value = next;
      onValueChange?.(next);
    },
  });

  // Nothing here follows the menu's state, so the group re-derives with its own props only.
  const merged = $derived(
    mergeProps(
      connectDropdownMenu(service, normalizeProps, getVariant()).getRadioGroupProps(),
      rest,
    ),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
