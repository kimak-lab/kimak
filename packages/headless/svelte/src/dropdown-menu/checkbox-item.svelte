<!--
  @component
  One `role="menuitemcheckbox"` item. Activating it reports the next state through
  `onCheckedChange` and keeps the menu open, unless `closeOnSelect` is set. It shows `checked`
  (`true`, `false`, or `"indeterminate"`). Supports `bind:checked` next to `onCheckedChange`; a
  plain `checked={x}` without `bind:` is one-way. Put a `DropdownMenuItemIndicator` inside to
  show the mark.

  While `disabled` it does not run your `onclick`. It updates only when it gains or loses the
  highlight or when its own props change.
-->
<script lang="ts">
  import { connectDropdownMenu, selectDropdownMenuItemState } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideDropdownMenuItemContext, useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuCheckboxItemProps } from "./types.js";

  let {
    children,
    id,
    checked = $bindable(),
    onCheckedChange,
    disabled,
    closeOnSelect,
    textValue,
    as = "div",
    onclick,
    ...rest
  }: DropdownMenuCheckboxItemProps = $props();
  const { service, getVariant } = useDropdownMenuContext();

  const propsId = $props.id();
  const itemId = $derived(id ?? `kimak-${propsId}`);
  const getItemState = useSelector(service, (snapshot) =>
    selectDropdownMenuItemState(snapshot, itemId),
  );

  // Always written back, so `bind:checked` also works on a variable that starts undefined.
  const report = (next: boolean) => {
    checked = next;
    onCheckedChange?.(next);
  };

  const merged = $derived.by(() => {
    getItemState();
    const partProps = connectDropdownMenu(
      service,
      normalizeProps,
      getVariant(),
    ).getCheckboxItemProps({
      id: itemId,
      checked,
      onCheckedChange: report,
      disabled,
      closeOnSelect,
      textValue,
    });
    return mergeProps(partProps, rest, disabled ? undefined : { onclick });
  });

  provideDropdownMenuItemContext({ getChecked: () => checked ?? false });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
