<!--
  @component
  The `<label>` of the field. Points at the field's control with `for`, so
  clicking it focuses or activates the control: at the id the control was
  given, or else at the field's control id. A `for` you pass wins.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useFieldContext } from "./context.js";
  import type { FieldLabelProps } from "./types.js";

  let { children, as = "label", ...rest }: FieldLabelProps = $props();
  const { getApi } = useFieldContext();
  const merged = $derived(mergeProps(getApi().getLabelProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
