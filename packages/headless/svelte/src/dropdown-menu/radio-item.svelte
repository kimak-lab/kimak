<!--
  @component
  One `role="menuitemradio"` item of a `DropdownMenuRadioGroup`. It is checked while the group's
  value equals its own `value`, and keeps the menu open when activated unless `closeOnSelect` is
  set. Put a `DropdownMenuItemIndicator` inside to show the mark.

  While `disabled` it does not run your `onclick`. It updates only when it gains or loses the
  highlight, when the group's value changes, or when its own props change.
-->
<script lang="ts">
  import { connectDropdownMenu, selectDropdownMenuItemState } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import {
    provideDropdownMenuItemContext,
    useDropdownMenuContext,
    useDropdownMenuRadioGroupContext,
  } from "./context.js";
  import type { DropdownMenuRadioItemProps } from "./types.js";

  let {
    children,
    id,
    value,
    disabled,
    closeOnSelect,
    textValue,
    as = "div",
    onclick,
    ...rest
  }: DropdownMenuRadioItemProps = $props();
  const { service, getVariant } = useDropdownMenuContext();
  const group = useDropdownMenuRadioGroupContext();

  const propsId = $props.id();
  const itemId = $derived(id ?? `kimak-${propsId}`);
  const getItemState = useSelector(service, (snapshot) =>
    selectDropdownMenuItemState(snapshot, itemId),
  );

  const merged = $derived.by(() => {
    getItemState();
    const partProps = connectDropdownMenu(service, normalizeProps, getVariant()).getRadioItemProps({
      id: itemId,
      value,
      groupValue: group.getValue(),
      onValueChange: group.onValueChange,
      disabled,
      closeOnSelect,
      textValue,
    });
    return mergeProps(partProps, rest, disabled ? undefined : { onclick });
  });

  provideDropdownMenuItemContext({
    getChecked: () => group.getValue() !== undefined && group.getValue() === value,
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
