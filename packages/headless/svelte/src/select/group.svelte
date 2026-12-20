<!--
  @component
  The `role="group"` `<div>` that groups related options. It is labelled by the `SelectLabel`
  inside it, while one is rendered: the group generates the label's id, provides it, and follows
  only whether the label is in the DOM, not the whole select.
-->
<script lang="ts">
  import { connectSelect } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideSelectGroupContext, useSelectContext } from "./context.js";
  import type { SelectGroupProps } from "./types.js";

  let { children, as = "div", ...rest }: SelectGroupProps = $props();
  const { service } = useSelectContext();

  const propsId = $props.id();
  const labelId = `kimak-${propsId}`;
  provideSelectGroupContext(labelId);

  // The group references its label only while the label is in the DOM, so it follows that one
  // fact and not the whole select.
  const getLabelRendered = useSelector(service, (snapshot) => snapshot.context.labels.has(labelId));

  const merged = $derived.by(() => {
    getLabelRendered();
    const partProps = connectSelect(service, normalizeProps).getGroupProps({ labelId });
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
