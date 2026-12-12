<!--
  @component
  A native `<select>` with the input look and a chevron, inside a wrapper
  `<div>`. Options are plain `<option>` and `<optgroup>` elements. Supports
  `bind:value`. Other attributes and `class` go to the `<select>`;
  `rootProps` reach the wrapper.

  Inside a `Field` it is the field's control without a wrapper component: it
  takes the id the field's label points at, is described by the field's
  description and error, and inherits `disabled`, `required`, and the invalid
  state. Its own `disabled` and `required` win over the field's. A native
  select has no read-only state, so a read-only field only adds
  `data-readonly`. Reach the `<select>` with `{@attach}`.

  ```svelte
  <Field>
    <FieldLabel>Country</FieldLabel>
    <NativeSelect bind:value={country}>
      <option value="id">Indonesia</option>
      <option value="jp">Japan</option>
    </NativeSelect>
  </Field>
  ```
-->
<script lang="ts">
  import { mergeProps, normalizeProps } from "@kimak/headless-svelte";
  import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-svelte/field";
  import type { HTMLAttributes, HTMLSelectAttributes } from "svelte/elements";
  import {
    nativeSelectAttrs,
    nativeSelectIconAttrs,
    nativeSelectSelectAttrs,
    type NativeSelectSize,
  } from "./native-select-attrs.js";

  /**
   * Props of `NativeSelect`: the `<select>` attributes, `size`, a bindable
   * `value`, and `rootProps`. The native numeric `size` attribute, which
   * turns a select into a list box, is replaced by the look prop; use
   * `multiple` for a list box.
   */
  export interface NativeSelectProps extends Omit<HTMLSelectAttributes, "size"> {
    /**
     * The size, written as `data-size` on the wrapper. Each size has the
     * height of the Input size of the same name.
     * @default "md"
     */
    size?: NativeSelectSize;
    /** Attributes of the wrapper `<div>`, such as a `class` that sets its width. */
    rootProps?: Omit<HTMLAttributes<HTMLDivElement>, "children">;
  }

  let { size, value = $bindable(), rootProps, children, ...props }: NativeSelectProps = $props();
  const getField = useFieldControl();
  const fieldAttrs = $derived.by(() => {
    const field = getField();
    if (!field) return undefined;
    // `readonly` is not an attribute of <select>; the field state still reaches data-readonly.
    const { readOnly: _readOnly, ...attrs } = getFieldControlAttrs(field, {
      disabled: props.disabled ?? undefined,
      required: props.required ?? undefined,
    });
    return normalizeProps.element(attrs);
  });
  const root = $derived(nativeSelectAttrs({ size }));
  const merged = $derived(mergeProps(nativeSelectSelectAttrs(), fieldAttrs, props));
  const icon = nativeSelectIconAttrs();
</script>

<div {...root} {...rootProps}>
  <select bind:value {...merged}>{@render children?.()}</select>
  <span {...icon} aria-hidden="true"></span>
</div>
