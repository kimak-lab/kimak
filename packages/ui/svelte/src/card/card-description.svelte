<!--
  @component
  Supporting text under the `CardTitle`, in the muted color.
-->
<script lang="ts">
  import { cardDescriptionAttrs } from "./card-attrs.js";
  import type { CardPartProps } from "./types.js";

  let { children, as = "div", ...props }: CardPartProps = $props();
  const look = cardDescriptionAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
