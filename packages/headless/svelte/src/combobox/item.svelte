<!--
  @component
  One `role="option"` of the list. A click on it, or Enter while it is highlighted, chooses its
  value. It never takes focus: the combobox highlights it with `aria-activedescendant`. Put a
  `ComboboxItemText` inside it to name the option, and a `ComboboxItemIndicator` to mark the
  selected one. Compose it onto a link with `as="a" href="…"`.

  While `disabled` it does not run your `onclick`: a disabled item is a `<div>`, which the
  browser does not keep from firing `click`, and core's handler cannot stop the one that runs
  after it.

  It derives again only when it gains or loses the highlight or the selection, or when its own
  props change, so moving the highlight or typing does not touch the other items.
-->
<script lang="ts">
  import { connectCombobox, selectComboboxItemState } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideComboboxItemContext, useComboboxContext } from "./context.js";
  import type { ComboboxItemProps } from "./types.js";

  let {
    children,
    value,
    disabled,
    textValue,
    as = "div",
    onclick,
    ...rest
  }: ComboboxItemProps = $props();
  const { service } = useComboboxContext();
  // A getter, so the text and the indicator follow a change of the item's value.
  provideComboboxItemContext({
    get value() {
      return value;
    },
  });

  // The combobox's `id` is part of the slice, because the item's own id is built from it.
  const getItemState = useSelector(service, (snapshot) => ({
    ...selectComboboxItemState(snapshot, value),
    id: snapshot.props.id,
  }));

  const merged = $derived.by(() => {
    // The only dependency on the machine: the slice keeps its identity while it is equal, so
    // the other items' changes do not re-derive these props.
    getItemState();
    const partProps = connectCombobox(service, normalizeProps).getItemProps({
      value,
      disabled,
      textValue,
    });
    return mergeProps(partProps, rest, disabled ? undefined : { onclick });
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
