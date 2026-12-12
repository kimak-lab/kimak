<!--
  @component
  A short summary of the `Alert` message.
-->
<script lang="ts">
  import { alertTitleAttrs } from "./alert-attrs.js";
  import type { AlertPartProps } from "./types.js";

  let { children, as = "div", ...props }: AlertPartProps = $props();
  const look = alertTitleAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
