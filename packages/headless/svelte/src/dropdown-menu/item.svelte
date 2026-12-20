<!--
  @component
  One `role="menuitem"` action of the menu. A click, Enter, or Space on it runs your `onclick` and
  closes the menu (unless `closeOnSelect` is false). Compose it onto a link with
  `as="a" href="…"`.

  While `disabled` it does not run your `onclick`: a disabled item is a `<div>`, which the browser
  does not keep from firing `click`, and core's handler cannot stop the one that runs after it.

  It updates only when it gains or loses the highlight or when its own props change, so moving
  the highlight does not touch the other items.
-->
<script lang="ts">
  import { connectDropdownMenu, selectDropdownMenuItemState } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuItemProps } from "./types.js";

  let {
    children,
    id,
    disabled,
    closeOnSelect,
    textValue,
    as = "div",
    onclick,
    ...rest
  }: DropdownMenuItemProps = $props();
  const { service, getVariant } = useDropdownMenuContext();

  // SSR-stable and unique per `idPrefix`. The same id goes to the getter, which registers the
  // item under it, and to the element.
  const propsId = $props.id();
  const itemId = $derived(id ?? `kimak-${propsId}`);
  const getItemState = useSelector(service, (snapshot) =>
    selectDropdownMenuItemState(snapshot, itemId),
  );

  const merged = $derived.by(() => {
    // The only dependency on the machine: the slice keeps its identity while it is equal, so the
    // other items' changes do not re-derive these props.
    getItemState();
    const partProps = connectDropdownMenu(service, normalizeProps, getVariant()).getItemProps({
      id: itemId,
      disabled,
      closeOnSelect,
      textValue,
    });
    return mergeProps(partProps, rest, disabled ? undefined : { onclick });
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
