<!--
  @component
  Help text that describes the control. While it is rendered, the control's
  `aria-describedby` points at it.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useFieldContext } from "./context.js";
  import type { FieldDescriptionProps } from "./types.js";

  let { children, as = "p", ...rest }: FieldDescriptionProps = $props();
  const { getApi } = useFieldContext();
  const merged = $derived(mergeProps(getApi().getDescriptionProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
