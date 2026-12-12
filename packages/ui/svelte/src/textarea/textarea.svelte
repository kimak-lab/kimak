<!--
  @component
  A native `<textarea>` with the textarea look. Supports `bind:value`. It
  grows with its content (CSS `field-sizing: content`) from a 4rem minimum;
  browsers without `field-sizing` keep the `rows` height and the resize
  handle.

  Inside a `Field` it is the field's control without a wrapper, exactly like
  `Input`: it takes the id the label points at, is described by the field's
  messages, and inherits `disabled`, `required`, `readonly`, and the invalid
  state. Its own `disabled`, `required`, and `readonly` win over the field's.

  ```svelte
  <Field>
    <FieldLabel>Bio</FieldLabel>
    <Textarea placeholder="Tell us about yourself" bind:value={bio} />
  </Field>
  ```
-->
<script lang="ts">
  import { mergeProps, normalizeProps } from "@kimak/headless-svelte";
  import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-svelte/field";
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import { textareaAttrs } from "./textarea-attrs.js";

  /** Props of `Textarea`: the `<textarea>` attributes and a bindable `value`. */
  export type TextareaProps = Omit<HTMLTextareaAttributes, "children">;

  let { value = $bindable(), ...props }: TextareaProps = $props();
  const getField = useFieldControl();
  const fieldAttrs = $derived.by(() => {
    const field = getField();
    if (!field) return undefined;
    // Core emits the React dialect (`readOnly`), so it goes through the normalizer like a
    // `connect()` bag.
    return normalizeProps.input({
      ...getFieldControlAttrs(field, {
        disabled: props.disabled ?? undefined,
        required: props.required ?? undefined,
        readOnly: props.readonly ?? undefined,
      }),
    });
  });
  const merged = $derived(mergeProps(textareaAttrs(), fieldAttrs, props));
</script>

<textarea bind:value {...merged}></textarea>
