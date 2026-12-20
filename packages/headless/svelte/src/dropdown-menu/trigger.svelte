<!--
  @component
  The `<button>` that opens the menu and anchors it. Enter, Space, and the arrow keys open it from
  the keyboard; a click toggles it. With `disabled` it leaves the tab order and does not open the
  menu. With `as` it composes onto another element (a link) and drops the native button
  attributes (`type`, `name`, `value`, `form`, `disabled`) when that element is not a button.

  It follows everything the menu renders except the highlight.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import type { DropdownMenuTriggerProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";

  let { children, as = "button", disabled, ...rest }: DropdownMenuTriggerProps = $props();
  const { getApi } = useShellApi();
  const merged = $derived(
    mergeProps(getApi().getTriggerProps({ disabled: disabled ?? undefined }), rest),
  );
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
