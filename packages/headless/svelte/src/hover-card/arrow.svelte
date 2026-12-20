<!--
  @component
  The decorative `aria-hidden` pointer toward the trigger. Place it inside `HoverCardContent` and
  position it with `--kimak-arrow-x` and `--kimak-arrow-y`, which the positioner sets.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useHoverCardContext } from "./context.js";
  import type { HoverCardArrowProps } from "./types.js";

  let { children, as = "div", ...rest }: HoverCardArrowProps = $props();
  const { getApi } = useHoverCardContext();
  const merged = $derived(mergeProps(getApi().getArrowProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
