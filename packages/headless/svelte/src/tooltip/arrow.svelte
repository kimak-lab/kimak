<!--
  @component
  The decorative `aria-hidden` pointer toward the trigger. Place it inside `TooltipContent` and
  position it with `--kimak-arrow-x` and `--kimak-arrow-y`, which the positioner sets.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useTooltipContext } from "./context.js";
  import type { TooltipArrowProps } from "./types.js";

  let { children, as = "div", ...rest }: TooltipArrowProps = $props();
  const { getApi } = useTooltipContext();
  const merged = $derived(mergeProps(getApi().getArrowProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
