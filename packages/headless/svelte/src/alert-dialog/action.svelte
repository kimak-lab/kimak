<!--
  @component
  The button that confirms the decision. A click closes the alert dialog and
  runs the `onclick` you pass, right after the close is requested. To keep the
  alert dialog open while the action runs, control `open` and ignore the close
  request.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { useAlertDialog } from "./context.js";
  import type { AlertDialogActionProps } from "./types.js";

  let { children, as = "button", ...rest }: AlertDialogActionProps = $props();
  const getApi = useAlertDialog();
  const merged = $derived(mergeProps(getApi().getActionProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<!-- Two branches, so an empty button holds no render anchor. -->

{#if children}
  <svelte:element this={as} {...host}>
    {@render children()}
  </svelte:element>
{:else}
  <svelte:element this={as} {...host}></svelte:element>
{/if}
