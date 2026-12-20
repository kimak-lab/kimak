<!--
  @component
  The popup with its plumbing in one part: renders `ComboboxPortal` > `ComboboxPositioner` >
  `ComboboxContent`. Put a `ComboboxEmpty` and a `ComboboxList` in it. Attributes other than
  `container`, `positionerProps`, and `forceMount` go to the content. The popup is at least as
  wide as the control and as tall as the space allows; the list scrolls. Mounted while open and
  until its exit animation finishes.
-->
<script lang="ts">
  import {
    ComboboxContent as ComboboxContentPart,
    ComboboxPortal,
    ComboboxPositioner,
    type ComboboxContentProps as ComboboxContentPartProps,
    type ComboboxPositionerProps,
  } from "@kimak/headless-svelte/combobox";

  /** Props of the sugar `ComboboxContent`: the headless content props plus the bundled parts' options. */
  export interface ComboboxContentProps extends ComboboxContentPartProps {
    /**
     * The portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the positioner `<div>` that wraps the content. */
    positionerProps?: Omit<ComboboxPositionerProps, "children" | "forceMount">;
  }

  let {
    children,
    container = null,
    positionerProps = {},
    forceMount = false,
    ...props
  }: ComboboxContentProps = $props();
</script>

<ComboboxPortal {container}>
  <ComboboxPositioner {...positionerProps} {forceMount}>
    <ComboboxContentPart {...props} {forceMount}>
      {@render children?.()}
    </ComboboxContentPart>
  </ComboboxPositioner>
</ComboboxPortal>
