<!--
  @component
  The icon at the start of an `Alert`. Put an SVG inside; it is sized to 1rem
  and takes the alert's text color. Hidden from assistive technology, so the
  title carries the meaning.
-->
<script lang="ts">
  import { alertIconAttrs } from "./alert-attrs.js";
  import type { AlertPartProps } from "./types.js";

  let { children, as = "div", ...props }: AlertPartProps = $props();
  const look = alertIconAttrs();
</script>

<svelte:element this={as} {...look} aria-hidden="true" {...props}>
  {@render children?.()}
</svelte:element>
