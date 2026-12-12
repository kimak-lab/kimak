<!--
  @component
  One `<button aria-pressed>` of a `ToggleGroupRoot`. Click, Space, and Enter
  turn it on or off; the arrow keys, Home, and End move focus to the other
  enabled items.

  It updates only when its own slice of the group changes (pressed, focused,
  the group's `disabled` and `orientation`), so pressing an item or moving
  focus does not touch the other items.
-->
<script lang="ts">
  import {
    connectToggleGroup,
    omitNativeButtonAttrs,
    selectToggleGroupItemState,
  } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useToggleGroupContext } from "./context.js";
  import type { ToggleGroupItemProps } from "./types.js";

  let { children, value, disabled, as = "button", ...rest }: ToggleGroupItemProps = $props();
  const { service } = useToggleGroupContext();
  const getItemState = useSelector(service, (snapshot) =>
    selectToggleGroupItemState(snapshot, value),
  );

  const merged = $derived.by(() => {
    // The only dependency on the machine: the slice keeps its identity while it is equal, so
    // other items' changes do not re-derive these props.
    getItemState();
    const itemProps = { value, disabled };
    // Core builds item props from that slice only, so reading the whole snapshot here, without
    // subscribing to it, cannot go stale.
    const partProps = untrack(() =>
      connectToggleGroup(service, normalizeProps).getItemProps(itemProps),
    );
    return mergeProps(partProps, rest);
  });
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
