<!--
  @component
  The column that stacks the label, the description, and the error beside the
  control, for a horizontal field (a checkbox or a switch next to its text).
  Renders a `<div>` and adds no ARIA; the parts inside keep their wiring.

  ```svelte
  <FieldRoot>
    <CheckboxRoot />
    <FieldContent>
      <FieldLabel>Accept the terms</FieldLabel>
      <FieldDescription>You can withdraw at any time.</FieldDescription>
    </FieldContent>
  </FieldRoot>
  ```
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useFieldContext } from "./context.js";
  import type { FieldContentProps } from "./types.js";

  let { children, as = "div", ...rest }: FieldContentProps = $props();
  const { getApi } = useFieldContext();
  const merged = $derived(mergeProps(getApi().getContentProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
