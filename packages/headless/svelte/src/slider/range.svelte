<!--
  @component
  The filled part of the track inside `SliderTrack`: from the minimum to the
  thumb with one value, from the first thumb to the last with several. An
  inline style places it in percent, so it renders on the server.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useSliderContext } from "./context.js";
  import type { SliderRangeProps } from "./types.js";

  let { children, as = "div", ...rest }: SliderRangeProps = $props();
  const { getApi } = useSliderContext();
  const merged = $derived(mergeProps(getApi().getRangeProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
