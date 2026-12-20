<!--
  @component
  The decorative `aria-hidden` pointer toward the trigger. Place it inside the positioner, next to
  the content and not inside it: the content scrolls, and an arrow inside it would be clipped.
  Position it with `--kimak-arrow-x` and `--kimak-arrow-y`, which the positioner sets.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import type { DropdownMenuArrowProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";

  let { children, as = "div", ...rest }: DropdownMenuArrowProps = $props();
  const { getApi } = useShellApi();
  const merged = $derived(mergeProps(getApi().getArrowProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
