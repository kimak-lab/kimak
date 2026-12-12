<!--
  @component
  The name of a `Card`. Renders a `<div>`, so it adds no heading by default;
  pick the level that fits the page outline with `as`, for example `as="h2"`.

  ```svelte
  <CardTitle as="h2">Team</CardTitle>
  ```
-->
<script lang="ts">
  import { cardTitleAttrs } from "./card-attrs.js";
  import type { CardPartProps } from "./types.js";

  let { children, as = "div", ...props }: CardPartProps = $props();
  const look = cardTitleAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
