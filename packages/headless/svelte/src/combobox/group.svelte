<!--
  @component
  The `role="group"` `<div>` that groups related options. It is labelled by the `ComboboxLabel`
  inside it, while one is rendered: the group generates the label's id, provides it, and follows
  only whether the label is in the DOM, not the whole combobox.
-->
<script lang="ts">
  import { connectCombobox } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideComboboxGroupContext, useComboboxContext } from "./context.js";
  import type { ComboboxGroupProps } from "./types.js";

  let { children, as = "div", ...rest }: ComboboxGroupProps = $props();
  const { service } = useComboboxContext();

  const propsId = $props.id();
  const labelId = `kimak-${propsId}`;
  provideComboboxGroupContext(labelId);

  // The group references its label only while the label is in the DOM, so it follows that one
  // fact and not the whole combobox.
  const getLabelRendered = useSelector(service, (snapshot) => snapshot.context.labels.has(labelId));

  const merged = $derived.by(() => {
    getLabelRendered();
    const partProps = connectCombobox(service, normalizeProps).getGroupProps({ labelId });
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
