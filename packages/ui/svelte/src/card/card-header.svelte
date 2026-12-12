<!--
  @component
  The top row of a `Card`: the title and the description, and an action at
  the end.
-->
<script lang="ts">
  import { cardHeaderAttrs } from "./card-attrs.js";
  import type { CardPartProps } from "./types.js";

  let { children, as = "div", ...props }: CardPartProps = $props();
  const look = cardHeaderAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
