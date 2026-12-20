<!--
  @component
  The `<button role="combobox">` that opens the list and, right after it, the visually hidden
  native `<input>` that submits, resets, and validates with the form. The trigger carries the
  select's `id`, so a `<label for>` reaches it. Enter, Space, and the arrow keys open the list
  from the keyboard; a typed character selects the next option by label while the list is closed
  and `items` is set. Props for the hidden input go through `hiddenInputProps`. With `as` it
  composes onto another element and drops the native button attributes (`type`, `name`, `value`,
  `form`, `disabled`) when that element is not a button.

  It follows everything the select renders except the highlight and the value, so it derives
  again when the list opens or closes and not when a value is chosen (unless that changes
  `data-placeholder`).
-->
<script lang="ts">
  import { omitNativeButtonAttrs, trackSelectInput } from "@kimak/core";
  import { tick } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { useSelectContext } from "./context.js";
  import type { SelectTriggerProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";

  let { children, as = "button", hiddenInputProps, ...rest }: SelectTriggerProps = $props();
  const { service, getFieldAttrs } = useSelectContext();
  const { getApi } = useShellApi();
  const merged = $derived(mergeProps(getApi().getTriggerProps(), getFieldAttrs(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
  const inputProps = $derived(mergeProps(getApi().getHiddenInputProps(), hiddenInputProps));

  // `trackSelectInput` looks the owning form up once, so a new `form` id restarts it. The
  // attachments of the trigger and of the hidden input are not guaranteed to have run before this
  // effect, so wait a tick before it reads `service.refs`.
  const form = $derived(inputProps.form);
  $effect(() => {
    void form;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackSelectInput(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
<!-- After the trigger and outside it, because a button cannot contain an input. No id, so a
     `<label for>` reaches the trigger and not the input. A static `<input>` (not
     `svelte:element`), so server rendering writes the initial value into the HTML. -->
<input {...inputProps} />
