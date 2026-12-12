<!--
  @component
  The track `<div>` the thumbs move along inside `SliderRoot`. Its box is
  measured to turn a pointer position into a value, so it must span the root's
  full length. Put the range inside it.

  It updates only when the slider's flags change (orientation, disabled, and
  so on), not on every pointer move.
-->
<script lang="ts">
  import { connectSlider, getSliderIds, selectSliderRootState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useSliderContext } from "./context.js";
  import type { SliderTrackProps } from "./types.js";

  let { children, as = "div", ...rest }: SliderTrackProps = $props();
  const { service } = useSliderContext();
  const getRootState = useSelector(service, selectSliderRootState);
  const getIds = useSelector(service, (snapshot) => getSliderIds(snapshot.props));

  const merged = $derived.by(() => {
    getRootState();
    getIds();
    // Core builds the track props from those slices only, so reading the whole snapshot here,
    // without subscribing to it, cannot go stale.
    const partProps = untrack(() => connectSlider(service, normalizeProps).getTrackProps());
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
