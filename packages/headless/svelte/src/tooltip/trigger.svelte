<!--
  @component
  The element the tooltip describes. Hover, focus, and press open and close it. With `as` it
  composes onto any focusable element and drops the native button attributes (`type`, `name`,
  `value`, `form`, `disabled`) when that element is not a button.

  A disabled `<button>` receives no pointer events, so the tooltip would never open. Put the
  trigger on a wrapper (`as="span"` with `tabindex="0"`) or keep the button focusable with
  `aria-disabled` instead of `disabled`.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { useTooltipContext } from "./context.js";
  import type { TooltipTriggerProps } from "./types.js";

  let { children, as = "button", ...rest }: TooltipTriggerProps = $props();
  const { getApi } = useTooltipContext();
  const merged = $derived(mergeProps(getApi().getTriggerProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
