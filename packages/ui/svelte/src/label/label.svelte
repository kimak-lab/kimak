<!--
  @component
  A native `<label>` with the label look. Point it at a control with `for`, or
  wrap the control in it. It is not wired to a field: inside a `Field`, use
  `FieldLabel`, which points at the field's control and looks the same.
  Look-only: no machine.

  ```svelte
  <Label for="newsletter">Subscribe to the newsletter</Label>
  ```
-->
<script lang="ts">
  import type { HTMLLabelAttributes } from "svelte/elements";
  import { labelAttrs } from "./label-attrs.js";

  /** Props of `Label`: the `<label>` attributes and `as`. */
  export interface LabelProps extends HTMLLabelAttributes {
    /**
     * Host tag, such as `as="span"` for a caption that labels nothing natively.
     * @default "label"
     */
    as?: string;
  }

  let { children, as = "label", ...props }: LabelProps = $props();
</script>

<svelte:element this={as} {...labelAttrs()} {...props}>{@render children?.()}</svelte:element>
