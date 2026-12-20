<!--
  @component
  The hover card root. Owns the open state and renders no element. Supports `bind:open` next to
  `onOpenChange`. Use it with `HoverCardTrigger` and `HoverCardContent`; the parts are also
  reachable as `HoverCard.Trigger`, `HoverCard.Content`.

  A hover card is supplementary: it previews what is behind a link for sighted users and is not
  announced to screen readers. Everything in it must also be reachable by following the link.

  ```svelte
  <HoverCard>
    <HoverCardTrigger href="/ada">Ada Lovelace</HoverCardTrigger>
    <HoverCardContent>
      <p>Mathematician, wrote the first program.</p>
    </HoverCardContent>
  </HoverCard>
  ```
-->
<script lang="ts">
  import { HoverCardRoot, type HoverCardRootProps } from "@kimak/headless-svelte";

  let { open = $bindable(), children, ...props }: HoverCardRootProps = $props();
</script>

<HoverCardRoot bind:open {...props}>
  {@render children?.()}
</HoverCardRoot>
