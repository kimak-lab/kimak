<!--
  @component
  Renders the `<button>` of the toast's `action`: pressing it runs the callback and dismisses the
  toast. Without children it shows the label of the action. It renders nothing while the toast
  has no action. With `as` it composes onto another element and drops the native button
  attributes (`type`) when that element is not a button.
-->
<script lang="ts">
  import { connectToaster, omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import type { ToastActionProps } from "./types.js";
  import { useToastPart } from "./use-toast.svelte.js";

  let { as = "button", children, ...rest }: ToastActionProps = $props();
  const { toaster, id, getToast } = useToastPart("ToastAction");
  const action = $derived(getToast()?.action);
  const merged = $derived(
    mergeProps(connectToaster(toaster, normalizeProps).getActionProps(id), rest),
  );
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

{#if action}
  <svelte:element this={as} {...host}>
    {#if children}
      {@render children()}
    {:else}
      {action.label}
    {/if}
  </svelte:element>
{/if}
