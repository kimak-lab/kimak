<!--
  @component
  The bottom row of a `Card`, laid out as a flex row, usually for actions.
-->
<script lang="ts">
  import { cardFooterAttrs } from "./card-attrs.js";
  import type { CardPartProps } from "./types.js";

  let { children, as = "div", ...props }: CardPartProps = $props();
  const look = cardFooterAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
