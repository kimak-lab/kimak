<!--
  @component
  The `role="slider"` `<span>` thumb of the value at `index` (default `0`)
  inside `SliderRoot`. It takes focus and moves with the arrow keys, Page Up,
  Page Down, Home, and End; an inline style centers it on its value. Name it
  with `aria-label` or `aria-labelledby`, or with a `FieldLabel`. Renders
  nothing when the value has no entry at `index`.

  It updates only when its own slice changes (its value, whether it is
  dragged, and the slider's flags), so dragging one thumb does not touch the
  others.
-->
<script lang="ts">
  import { connectSlider, selectSliderThumbState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useSliderContext } from "./context.js";
  import type { SliderThumbProps } from "./types.js";

  let { children, index = 0, as = "span", ...rest }: SliderThumbProps = $props();
  const { service, getFieldAttrs } = useSliderContext();
  const getThumbState = useSelector(service, (snapshot) => selectSliderThumbState(snapshot, index));

  const merged = $derived.by(() => {
    // The only dependency on the machine: the slice keeps its identity while it is equal, so
    // the other thumbs' changes do not re-derive these props.
    getThumbState();
    const thumbProps = { index };
    // Core builds thumb props from that slice only, so reading the whole snapshot here, without
    // subscribing to it, cannot go stale.
    const partProps = untrack(() =>
      connectSlider(service, normalizeProps).getThumbProps(thumbProps),
    );
    // The field's references come before the consumer's props, so a consumer `aria-label` wins.
    return mergeProps(partProps, getFieldAttrs(), rest);
  });
</script>

{#if getThumbState().value !== undefined}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
