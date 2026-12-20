<!--
  @component
  The fixed-position wrapper that places the submenu on the inline-end side of its sub trigger
  (left in right-to-left text). Mounted while the submenu is open, with `forceMount`, and until
  the exit animations below it finish. While open it starts the dropdown menu behavior for the
  submenu: positioning, dismissal, and focus.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { DropdownMenuSubPositionerProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";
  import { useTrackMenu } from "./use-track-menu.svelte.js";

  let {
    children,
    as = "div",
    forceMount = false,
    ...rest
  }: DropdownMenuSubPositionerProps = $props();
  const { getApi } = useShellApi();
  const open = $derived(getApi().open);
  const { isParentTracking } = useTrackMenu(() => open);
  // A submenu that is open from its first render waits for the menu around it to start: a modal
  // root marks everything outside its content inert then, and a submenu already in the body
  // would be marked too.
  const presence = usePresence(() => ({ present: open && isParentTracking(), forceMount }));
  const merged = $derived(
    mergeProps(getApi().getSubPositionerProps(), { ref: presence.ref }, rest),
  );
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
