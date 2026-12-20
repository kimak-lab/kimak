<!--
  @component
  The whole text control: the control `<div>` with the input, the clear button, and the trigger
  button in it, and the hidden inputs that submit the value. `<ComboboxInput placeholder="Search…" />`
  is all it takes. The recipe draws the chevron and the cross while the buttons are empty.

  Attributes and `ref` go to the `<input>`; `controlProps` reaches the wrapper and
  `hiddenInputProps` the hidden input. Name the input with a `<label for>`, a `FieldLabel`, or
  `aria-label`: a placeholder is not a name. `size` is a look prop, written as `data-size` on the
  control.
-->
<script lang="ts">
  import {
    ComboboxClear,
    ComboboxControl,
    ComboboxInput as ComboboxInputPart,
    ComboboxTrigger,
    type ComboboxControlProps,
    type ComboboxInputProps as ComboboxInputPartProps,
  } from "@kimak/headless-svelte/combobox";
  import { comboboxControlAttrs, type ComboboxSize } from "./combobox-attrs.js";

  /**
   * Props of the sugar `ComboboxInput`: the headless input props (`ref`, `hiddenInputProps`, the
   * native `<input>` attributes) plus the look and bundling props. The native numeric `size`
   * attribute is replaced by the look prop; set a width in CSS instead.
   */
  export interface ComboboxInputProps extends Omit<ComboboxInputPartProps, "size"> {
    /**
     * The size of the control, written as `data-size` on it; the heights match the Input sizes.
     * A `data-size` passed in `controlProps` wins.
     * @default "md"
     */
    size?: ComboboxSize;
    /**
     * Renders the trigger button, the chevron that opens the list.
     * @default true
     */
    showTrigger?: boolean;
    /**
     * Renders the clear button, a cross that shows while there is something to clear.
     * @default false
     */
    showClear?: boolean;
    /**
     * The accessible name of the trigger button.
     * @default "Toggle options"
     */
    triggerLabel?: string;
    /**
     * The accessible name of the clear button.
     * @default "Clear"
     */
    clearLabel?: string;
    /** Attributes and `ref` for the control `<div>` that wraps the input and its buttons. */
    controlProps?: Omit<ComboboxControlProps, "children">;
  }

  let {
    size,
    showTrigger = true,
    showClear = false,
    triggerLabel = "Toggle options",
    clearLabel = "Clear",
    controlProps,
    ...props
  }: ComboboxInputProps = $props();
  const look = $derived(comboboxControlAttrs({ size }));
</script>

<ComboboxControl {...look} {...controlProps}>
  <ComboboxInputPart {...props} />
  {#if showClear}
    <ComboboxClear aria-label={clearLabel} />
  {/if}
  {#if showTrigger}
    <ComboboxTrigger aria-label={triggerLabel} />
  {/if}
</ComboboxControl>
