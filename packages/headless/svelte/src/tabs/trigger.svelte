<!--
  @component
  One `<button role="tab">` of a `TabsList`. Click, Space, and Enter select its
  tab, and so does focus while `activationMode` is `automatic`; the arrow keys,
  Home, and End move focus to the other enabled triggers.

  It updates only when its own slice of the tabs changes (selected, focused,
  whether its panel is rendered, and the orientation), so selecting a tab does
  not touch the other triggers.
-->
<script lang="ts">
  import { connectTabs, omitNativeButtonAttrs, selectTabsTriggerState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useTabsContext } from "./context.js";
  import type { TabsTriggerProps } from "./types.js";

  let { children, value, disabled, as = "button", ...rest }: TabsTriggerProps = $props();
  const { service } = useTabsContext();
  const getTriggerState = useSelector(service, (snapshot) =>
    selectTabsTriggerState(snapshot, value),
  );

  // The slice is the only dependency on the machine: it keeps its identity while it is equal, so
  // other triggers' changes do not re-derive these props. Core builds trigger props from that
  // slice only, so reading the whole snapshot inside `untrack`, without subscribing to it, cannot
  // go stale. The trigger's own props are read outside `untrack`, so a change of `value` or
  // `disabled` still re-derives.
  const merged = $derived.by(() => {
    getTriggerState();
    const triggerProps = { value, disabled };
    const partProps = untrack(() =>
      connectTabs(service, normalizeProps).getTriggerProps(triggerProps),
    );
    return mergeProps(partProps, rest);
  });
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
