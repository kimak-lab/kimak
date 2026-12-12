<!--
  @component
  A form field: wires the `FieldLabel`, the control (`Input`, `Textarea`, or
  any Kimak form control rendered inside it), `FieldDescription`, and
  `FieldError` to each other, and writes the field state (`data-invalid`,
  `data-disabled`, `data-required`, `data-readonly`) on every part. It does
  not validate: set `invalid` yourself. Writes `orientation` as
  `data-orientation`. The parts are also reachable as `Field.Label`,
  `Field.Control`, `Field.Description`, `Field.Error`, `Field.Content`, and
  `Field.Root` (the headless root, without the look).

  ```svelte
  <Field invalid={!email.includes("@")} required>
    <FieldLabel>Email</FieldLabel>
    <Input type="email" bind:value={email} />
    <FieldDescription>We never share it.</FieldDescription>
    <FieldError>Enter a valid email.</FieldError>
  </Field>
  ```
-->
<script lang="ts">
  import { FieldRoot, type FieldRootProps } from "@kimak/headless-svelte/field";
  import { fieldAttrs, type FieldOrientation } from "./field-attrs.js";

  /** Props of `Field`: every `FieldRoot` prop plus the `orientation` look prop. */
  export interface FieldProps extends FieldRootProps {
    /**
     * Puts the label above the control (`vertical`) or beside it
     * (`horizontal`, for a checkbox or a switch). Written as
     * `data-orientation`; a `data-orientation` attribute passed directly wins.
     * @default "vertical"
     */
    orientation?: FieldOrientation;
  }

  let { children, orientation, ...props }: FieldProps = $props();
  const look = $derived(fieldAttrs({ orientation }));
</script>

<FieldRoot {...look} {...props}>
  {@render children?.()}
</FieldRoot>
