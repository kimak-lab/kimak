<!--
  @component
  The tabs. Renders the root `<div>` and runs the tabs machine. Give it a
  `defaultValue` (or bind `value`): without one no tab is selected and no
  panel shows. Supports `bind:value` next to `onValueChange`; the value is
  `""` or `undefined` while no tab is selected.

  It does not read the machine state: its props depend only on the props it is
  given (`id`, `ids`, `dir`, `orientation`), so selecting a tab or moving focus
  does not derive them again.

  ```svelte
  <TabsRoot bind:value={tab}>
    <TabsList aria-label="Settings">
      <TabsTrigger value="account">Account</TabsTrigger>
      <TabsTrigger value="password">Password</TabsTrigger>
    </TabsList>
    <TabsContent value="account">Manage your account.</TabsContent>
    <TabsContent value="password">Change your password.</TabsContent>
  </TabsRoot>
  ```
-->
<script lang="ts">
  import {
    connectTabs,
    createTabsMachine,
    getTabsIds,
    machinePropKeys,
    splitProps,
    tabsDefaults,
  } from "@kimak/core";
  import { tabsSpec } from "@kimak/spec";
  import { untrack } from "svelte";
  import { useDirection } from "../direction.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideTabsContext } from "./context.js";
  import type { TabsRootProps } from "./types.js";

  type BindableKey = "value" | "onValueChange";
  const SPEC_KEYS = machinePropKeys(tabsSpec);
  // `value` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "value" && key !== "onValueChange",
  );

  let {
    children,
    as = "div",
    value = $bindable(),
    onValueChange,
    ...props
  }: TabsRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createTabsMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
    dir: split[0].dir ?? inheritedDir(),
    value,
    onValueChange: (next: string) => {
      // Always written back, so `bind:value` also works on a variable that starts undefined.
      value = next;
      onValueChange?.(next);
    },
  }));
  // Only parts that read it (the list, `useTabs` consumers) depend on the whole snapshot; the
  // derived is lazy, so the root itself never subscribes through it.
  const api = $derived.by(() => connectTabs(tracked(service), normalizeProps));
  provideTabsContext({ getApi: () => api, service });

  // The root's props are built from these three machine props and nothing else, so it
  // subscribes to that slice instead of to the snapshot.
  const getRootState = useSelector(service, (snapshot) => ({
    id: getTabsIds(snapshot.props).root,
    dir: snapshot.props.dir ?? "ltr",
    orientation: snapshot.props.orientation ?? tabsDefaults.orientation,
  }));
  const merged = $derived.by(() => {
    getRootState();
    // Core builds the root props from that slice only, so reading the whole snapshot here,
    // without subscribing to it, cannot go stale.
    const rootProps = untrack(() => connectTabs(service, normalizeProps).getRootProps());
    return mergeProps(rootProps, split[1]);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
