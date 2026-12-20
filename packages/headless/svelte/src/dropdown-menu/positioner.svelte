<!--
  @component
  The fixed-position wrapper that places the content next to the trigger (flipping and shifting
  to stay in view). Mounted while the menu is open, with `forceMount`, and until the exit
  animations below it finish. While open it starts the dropdown menu behavior: positioning,
  dismissal, focus, and for a modal menu the scroll lock and the inert page.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { DropdownMenuPositionerProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";
  import { useTrackMenu } from "./use-track-menu.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: DropdownMenuPositionerProps = $props();
  const { getApi } = useShellApi();
  const open = $derived(getApi().open);
  useTrackMenu(() => open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
