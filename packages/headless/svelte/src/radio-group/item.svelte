<!--
  @component
  One `<button role="radio">` of a `RadioGroupRoot` and, right after it, the
  visually hidden native `<input type="radio">` that submits, resets, and
  validates with the form. Click, Space, and the arrow keys check it. Pass an
  `id` for a `<label for>` that names it, or wrap it in a `<label>`; items
  have no generated id. Props for the hidden input go through
  `hiddenInputProps`.

  It updates only when its own slice of the group changes (checked, focused,
  and the group's `disabled`, `readOnly`, `required`, `invalid`, `name`, and
  `form`), so checking an item or moving focus does not touch the other
  items.
-->
<script lang="ts">
  import { connectRadioGroup, omitNativeButtonAttrs, selectRadioGroupItemState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideRadioGroupItemContext, useRadioGroupContext } from "./context.js";
  import type { RadioGroupItemProps } from "./types.js";

  let {
    children,
    value,
    disabled,
    as = "button",
    hiddenInputProps,
    ...rest
  }: RadioGroupItemProps = $props();
  const { service } = useRadioGroupContext();
  const getItemState = useSelector(service, (snapshot) =>
    selectRadioGroupItemState(snapshot, value),
  );
  // Getters, so the indicator follows a change of the item's own props.
  provideRadioGroupItemContext({
    get value() {
      return value;
    },
    get disabled() {
      return disabled;
    },
  });

  // The slice is the only dependency on the machine: it keeps its identity while it is equal, so
  // other items' changes do not re-derive these props. Core builds item props from that slice
  // only, so reading the whole snapshot inside `untrack`, without subscribing to it, cannot go
  // stale. The item's own props are read outside `untrack`, so a change of `value` or `disabled`
  // still re-derives.
  const merged = $derived.by(() => {
    getItemState();
    const itemProps = { value, disabled };
    const partProps = untrack(() =>
      connectRadioGroup(service, normalizeProps).getItemProps(itemProps),
    );
    return mergeProps(partProps, rest);
  });
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
  const inputProps = $derived.by(() => {
    getItemState();
    const itemProps = { value, disabled };
    const partProps = untrack(() =>
      connectRadioGroup(service, normalizeProps).getHiddenInputProps(itemProps),
    );
    return mergeProps(partProps, hiddenInputProps);
  });
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
<!-- After the item, so a wrapping <label> activates the item, its first labelable descendant.
     Outside the button, because a button cannot contain an input. A static `<input>` (not
     `svelte:element`), so server rendering writes the initial checked state into the HTML. -->
<input {...inputProps} />
