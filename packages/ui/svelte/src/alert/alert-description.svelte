<!--
  @component
  The details of the `Alert` message. It can hold paragraphs and links.
-->
<script lang="ts">
  import { alertDescriptionAttrs } from "./alert-attrs.js";
  import type { AlertPartProps } from "./types.js";

  let { children, as = "div", ...props }: AlertPartProps = $props();
  const look = alertDescriptionAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
