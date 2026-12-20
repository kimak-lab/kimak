<!--
  @component
  The `role="menu"` panel of a submenu, labelled by its sub trigger. Focus moves into it when the
  submenu is opened with the keyboard. Mounted while the submenu is open, with `forceMount`, and
  until its exit animation finishes.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { DropdownMenuSubContentProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: DropdownMenuSubContentProps = $props();
  const { getApi } = useShellApi();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getSubContentProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
