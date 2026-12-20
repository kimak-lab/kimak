<!--
  @component
  The `role="group"` `<div>` that groups related items. It is labelled by the `DropdownMenuLabel`
  inside it, while one is rendered: the group generates the label's id, provides it, and follows
  only whether the label is in the DOM, not the whole menu.
-->
<script lang="ts">
  import { connectDropdownMenu } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideDropdownMenuGroupContext, useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuGroupProps } from "./types.js";

  let { children, as = "div", ...rest }: DropdownMenuGroupProps = $props();
  const { service, getVariant } = useDropdownMenuContext();

  const propsId = $props.id();
  const labelId = `kimak-${propsId}`;
  provideDropdownMenuGroupContext(labelId);

  // The group references its label only while the label is in the DOM, so it follows that one
  // fact and not the whole menu.
  const getLabelRendered = useSelector(service, (snapshot) => snapshot.context.labels.has(labelId));

  const merged = $derived.by(() => {
    getLabelRendered();
    const partProps = connectDropdownMenu(service, normalizeProps, getVariant()).getGroupProps({
      labelId,
    });
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
