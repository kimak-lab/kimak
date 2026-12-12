<!--
  @component
  A native `<input>` with the input look. Supports `bind:value`. Inside a
  `Field` it is the field's control without a wrapper: it takes the id the
  field's label points at, is described by the field's description and error,
  and inherits `disabled`, `required`, `readonly`, and the invalid state. Its
  own `disabled`, `required`, and `readonly` win over the field's. An `id` you
  set wins too, and the field's label points at it once the input has
  mounted.

  Standalone, it is a plain styled input; mark an invalid value with
  `aria-invalid`. Reach the node with `{@attach}`.

  ```svelte
  <Field invalid={!valid}>
    <FieldLabel>Email</FieldLabel>
    <Input type="email" bind:value={email} />
    <FieldError>Enter a valid email.</FieldError>
  </Field>
  ```
-->
<script lang="ts">
  import { mergeProps, normalizeProps } from "@kimak/headless-svelte";
  import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-svelte/field";
  import type { HTMLInputAttributes } from "svelte/elements";
  import { inputAttrs, type InputSize } from "./input-attrs.js";

  /**
   * Props of `Input`: the `<input>` attributes, `size`, and a bindable
   * `value`. The native numeric `size` attribute is replaced by the look prop;
   * set a width in CSS instead.
   */
  export interface InputProps extends Omit<HTMLInputAttributes, "size"> {
    /**
     * The size, written as `data-size`. Each size has the height of the Button
     * size of the same name. A `data-size` attribute passed directly wins.
     * @default "md"
     */
    size?: InputSize;
  }

  let { size, value = $bindable(), ...props }: InputProps = $props();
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
  const merged = $derived(mergeProps(inputAttrs({ size }), fieldAttrs, props));
</script>

<input bind:value {...merged} />
