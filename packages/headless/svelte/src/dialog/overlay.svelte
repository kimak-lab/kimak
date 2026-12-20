<!--
  @component
  The backdrop behind the content. Mounted while the dialog is open, with
  `forceMount`, and until its exit animation finishes; `data-state` switches to
  `closed` when the exit starts. It renders nothing while the dialog is not
  modal, even with `forceMount`: a non-modal dialog leaves the page usable, and a
  backdrop would dim and block it.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useDialogContext } from "./context.js";
  import type { DialogOverlayProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: DialogOverlayProps = $props();
  const { getApi } = useDialogContext();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getOverlayProps(), { ref: presence.ref }, rest));
</script>

{#if getApi().modal && presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
