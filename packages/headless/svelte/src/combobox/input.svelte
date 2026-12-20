<!--
  @component
  The `<input role="combobox">` the user types in and, right after it, the visually hidden inputs
  that submit, reset, and validate with the form: the main one, and with `multiple` one per
  selected value. The input carries the combobox's `id`, so a `<label for>` reaches it. Focus
  stays in it the whole time: the arrow keys move a highlight conveyed with
  `aria-activedescendant`, and typing opens the list and reports the text. Props for the main
  hidden input go through `hiddenInputProps`.

  It derives again with the text, the highlighted option, and the selected values, which it
  shows, and not with the position of the list. A text that a controlled parent does not accept is
  put back into the element. It renders static elements, so it has no `as`.
-->
<script lang="ts">
  import { getComboboxInputValue, trackComboboxInput } from "@kimak/core";
  import { tick } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { useComboboxContext } from "./context.js";
  import type { ComboboxInputProps } from "./types.js";
  import { useInputApi } from "./use-combobox-api.svelte.js";

  let { hiddenInputProps, ...rest }: ComboboxInputProps = $props();
  const { service, getFieldAttrs } = useComboboxContext();
  const { getApi } = useInputApi();

  // A controlled parent that does not accept an edit changes nothing, so nothing derives again
  // and the element keeps the typed text (Svelte skips a spread value that did not change). Once
  // the update has been applied, whatever the machine holds is what the input shows. A parent
  // that accepts the edit a tick later has the text already: the write is skipped, and the caret
  // does not jump.
  const restoreText = (event: Event) => {
    const element = event.currentTarget as HTMLInputElement | null;
    void tick().then(() => {
      const { context, props } = service.getSnapshot();
      const text = getComboboxInputValue(context, props);
      if (element && element.value !== text) element.value = text;
    });
  };

  // The field's attributes come before the consumer's, so a consumer `aria-describedby` wins.
  const merged = $derived(
    mergeProps(getApi().getInputProps(), { oninput: restoreText }, getFieldAttrs(), rest),
  );
  const mainInputProps = $derived(mergeProps(getApi().getHiddenInputProps(), hiddenInputProps));
  const hiddenInputValues = $derived(getApi().hiddenInputValues);

  // `trackComboboxInput` looks the owning form up once, so a new `form` id restarts it. The
  // attachments of the input and of the hidden input are not guaranteed to have run before this
  // effect, so wait a tick before it reads `service.refs`.
  const form = $derived(mainInputProps.form);
  $effect(() => {
    void form;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackComboboxInput(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

<input {...merged} />
<!-- After the input and outside any button, without an id, so a `<label for>` reaches the
     visible input and not these. Static `<input>` elements (not `svelte:element`), so server
     rendering writes the initial value into the HTML. -->
<input {...mainInputProps} />
{#each hiddenInputValues as hiddenValue (hiddenValue)}
  <!-- Svelte writes the `value` of a spread as a property, which a native form reset undoes to the
       `value` attribute, so the attribute (`defaultValue`) is written as well. -->
  <input {...getApi().getHiddenInputProps({ value: hiddenValue })} defaultValue={hiddenValue} />
{/each}
