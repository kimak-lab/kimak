<!--
  @component
  The keys of one shortcut. Renders a `<kbd>` around the `Kbd` keys, which is
  how HTML marks up a key combination.

  ```svelte
  <KbdGroup><Kbd>Ctrl</Kbd>+<Kbd>K</Kbd></KbdGroup>
  ```
-->
<script lang="ts">
  import { kbdGroupAttrs } from "./kbd-attrs.js";
  import type { KbdProps } from "./types.js";

  let { children, as = "kbd", ...props }: KbdProps = $props();
  const look = kbdGroupAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
