<!--
  @component
  The link the hover card previews. Hover and keyboard focus open the card after the open delay,
  and it closes once the pointer and focus have left both the trigger and the card. The trigger
  keeps the semantics of a link: a hover card adds no ARIA to it, and everything in the card must
  also be reachable by following the link. With `as` it composes onto any focusable element.

  Focus and blur are reported by the trigger itself, and `focus` does not bubble in Svelte: a
  wrapper (`as="span"`) needs `tabindex="0"` to be a trigger of its own.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useHoverCardContext } from "./context.js";
  import type { HoverCardTriggerProps } from "./types.js";

  let { children, as = "a", ...rest }: HoverCardTriggerProps = $props();
  const { getApi } = useHoverCardContext();
  const merged = $derived(mergeProps(getApi().getTriggerProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
