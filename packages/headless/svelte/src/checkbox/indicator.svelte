<!--
  @component
  The `<span>` mark inside `CheckboxRoot`. Mounted while the checkbox is
  checked or indeterminate (`data-state`), with `forceMount`, and until its
  exit animation finishes when the checkbox is unchecked. Put your icon
  inside, or leave it empty for the Tailwind recipe to draw a check or a
  dash. It is hidden from assistive technology.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useCheckboxContext } from "./context.js";
  import type { CheckboxIndicatorProps } from "./types.js";

  let { children, as = "span", forceMount = false, ...rest }: CheckboxIndicatorProps = $props();
  const { getApi } = useCheckboxContext();
  const presence = usePresence(() => ({ present: getApi().checked !== false, forceMount }));
  const merged = $derived(mergeProps(getApi().getIndicatorProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
