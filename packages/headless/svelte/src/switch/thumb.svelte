<!--
  @component
  The `<span>` thumb inside `SwitchRoot`, rendered in both states
  (`data-state`). The Tailwind recipe slides it to the end of the root while
  the switch is on. It may hold an icon, and it is hidden from assistive
  technology.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useSwitchContext } from "./context.js";
  import type { SwitchThumbProps } from "./types.js";

  let { children, as = "span", ...rest }: SwitchThumbProps = $props();
  const { getApi } = useSwitchContext();
  const merged = $derived(mergeProps(getApi().getThumbProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
