<!--
  @component
  A keyboard key, shown as a keycap. Renders the native `<kbd>`. Look-only: no
  machine.

  ```svelte
  Press <Kbd>Esc</Kbd> to close.
  ```
-->
<script lang="ts">
  import { kbdAttrs } from "./kbd-attrs.js";
  import type { KbdProps } from "./types.js";

  let { children, as = "kbd", ...props }: KbdProps = $props();
  const look = kbdAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
