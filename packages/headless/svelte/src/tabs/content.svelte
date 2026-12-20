<!--
  @component
  The `role="tabpanel"` `<div>` of one tab. Mounted while its tab is selected,
  and until its exit animation finishes; `data-state` switches to `inactive`
  when the exit starts. With `forceMount` it stays in the DOM, `hidden`, while
  the tab is not selected.

  It updates only when its own slice of the tabs changes (selected, whether its
  trigger is rendered, and the orientation).
-->
<script lang="ts">
  import { connectTabs, selectTabsContentState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useTabsContext } from "./context.js";
  import type { TabsContentProps } from "./types.js";

  let { children, value, forceMount = false, as = "div", ...rest }: TabsContentProps = $props();
  const { service } = useTabsContext();
  const getContentState = useSelector(service, (snapshot) =>
    selectTabsContentState(snapshot, value),
  );
  const presence = usePresence(() => ({ present: getContentState().active, forceMount }));

  // See the trigger: the slice, the part's own props, and the consumer's props are all it reads.
  const merged = $derived.by(() => {
    getContentState();
    const contentProps = { value, forceMount };
    const partProps = untrack(() =>
      connectTabs(service, normalizeProps).getContentProps(contentProps),
    );
    return mergeProps(partProps, { ref: presence.ref }, rest);
  });
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
