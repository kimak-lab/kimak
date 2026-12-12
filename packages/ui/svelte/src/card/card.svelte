<!--
  @component
  A surface that groups related content and actions. Renders a `<div>`; use
  `as="article"` or `as="section"` for a self-contained item or a region.
  Look-only: no machine.

  ```svelte
  <Card>
    <CardHeader>
      <CardTitle as="h2">Team</CardTitle>
      <CardDescription>Invite people to work with you.</CardDescription>
    </CardHeader>
    <CardContent>…</CardContent>
  </Card>
  ```
-->
<script lang="ts">
  import { cardAttrs } from "./card-attrs.js";
  import type { CardProps } from "./types.js";

  let { children, size, as = "div", ...props }: CardProps = $props();
  const look = $derived(cardAttrs({ size }));
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
