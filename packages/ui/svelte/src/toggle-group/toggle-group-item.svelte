<!--
  @component
  One toggle button of a `ToggleGroup`, in the group's `variant` and `size`
  unless it sets its own. Its children are the accessible name; give an
  icon-only item an `aria-label`.
-->
<script lang="ts">
  import {
    ToggleGroupItem as ToggleGroupItemPart,
    type ToggleGroupItemProps as ToggleGroupItemPartProps,
  } from "@kimak/headless-svelte/toggle-group";
  import type { ToggleSize, ToggleVariant } from "@kimak/spec";
  import { useToggleGroupLook } from "./look-context.js";
  import { toggleGroupItemAttrs } from "./toggle-group-attrs.js";

  /** Props of `ToggleGroupItem`: the headless item props plus the look props. */
  export interface ToggleGroupItemProps extends ToggleGroupItemPartProps {
    /**
     * The look, written as `data-variant`. Defaults to the group's variant.
     */
    variant?: ToggleVariant;
    /**
     * The size, written as `data-size`. Defaults to the group's size.
     */
    size?: ToggleSize;
  }

  let { children, variant, size, ...props }: ToggleGroupItemProps = $props();
  const group = useToggleGroupLook();
  const look = $derived(
    toggleGroupItemAttrs({ variant: variant ?? group.variant, size: size ?? group.size }),
  );
</script>

<ToggleGroupItemPart {...look} {...props}>
  {@render children?.()}
</ToggleGroupItemPart>
