<!--
  @component
  The list with its plumbing in one part: renders `SelectPortal` > `SelectPositioner` >
  `SelectContent`. Attributes other than `container`, `positionerProps`, and `forceMount` go to
  the content. The list is at least as wide as the trigger and scrolls when it is taller than the
  space the positioner measured. Mounted while open and until its exit animation finishes.
-->
<script lang="ts">
  import {
    SelectContent as SelectContentPart,
    SelectPortal,
    SelectPositioner,
    type SelectContentProps as SelectContentPartProps,
    type SelectPositionerProps,
  } from "@kimak/headless-svelte/select";

  /** Props of the sugar `SelectContent`: the headless content props plus the bundled parts' options. */
  export interface SelectContentProps extends SelectContentPartProps {
    /**
     * The portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the positioner `<div>` that wraps the content. */
    positionerProps?: Omit<SelectPositionerProps, "children" | "forceMount">;
  }

  let {
    children,
    container = null,
    positionerProps = {},
    forceMount = false,
    ...props
  }: SelectContentProps = $props();
</script>

<SelectPortal {container}>
  <SelectPositioner {...positionerProps} {forceMount}>
    <SelectContentPart {...props} {forceMount}>
      {@render children?.()}
    </SelectContentPart>
  </SelectPositioner>
</SelectPortal>
