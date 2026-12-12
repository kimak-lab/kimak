<!--
  @component
  A divider between buttons in a `ButtonGroup` (`role="separator"`). Its
  orientation is the opposite of the group's: vertical (the default) for a
  horizontal group.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { buttonGroupSeparatorAttrs, type ButtonGroupOrientation } from "./button-group-attrs.js";

  let {
    orientation = "vertical",
    ...props
  }: HTMLAttributes<HTMLDivElement> & {
    /**
     * Orientation of the divider line, written as `data-orientation` and `aria-orientation`.
     * @default "vertical"
     */
    orientation?: ButtonGroupOrientation;
  } = $props();

  const look = $derived(buttonGroupSeparatorAttrs({ orientation }));
</script>

<div {...look} role="separator" aria-orientation={orientation} {...props}></div>
