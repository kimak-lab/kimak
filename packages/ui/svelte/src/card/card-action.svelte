<!--
  @component
  A control in the top end corner of a `CardHeader`, such as a button or a
  link.
-->
<script lang="ts">
  import { cardActionAttrs } from "./card-attrs.js";
  import type { CardPartProps } from "./types.js";

  let { children, as = "div", ...props }: CardPartProps = $props();
  const look = cardActionAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
