<!--
  @component
  The collapsible. Renders the root `<div>` that groups the trigger and the
  content, and runs the collapsible machine. Its `id` is the component id, so
  a `<label for>` or an anchor can point at it. Supports `bind:open` next to
  `onOpenChange`.

  ```svelte
  <CollapsibleRoot bind:open>
    <CollapsibleTrigger>Show details</CollapsibleTrigger>
    <CollapsibleContent>The details.</CollapsibleContent>
  </CollapsibleRoot>
  ```
-->
<script lang="ts">
  import {
    connectCollapsible,
    createCollapsibleMachine,
    machinePropKeys,
    splitProps,
  } from "@kimak/core";
  import { collapsibleSpec } from "@kimak/spec";
  import { useDirection } from "../direction.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideCollapsibleContext } from "./context.js";
  import type { CollapsibleRootProps } from "./types.js";

  type BindableKey = "open" | "onOpenChange";
  const SPEC_KEYS = machinePropKeys(collapsibleSpec);
  // `open` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "open" && key !== "onOpenChange",
  );

  let {
    children,
    as = "div",
    open = $bindable(),
    onOpenChange,
    ...props
  }: CollapsibleRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createCollapsibleMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
    dir: split[0].dir ?? inheritedDir(),
    open,
    onOpenChange: (next: boolean) => {
      // Always written back, so `bind:open` also works on a variable that starts undefined.
      open = next;
      onOpenChange?.(next);
    },
  }));
  const api = $derived.by(() => connectCollapsible(tracked(service), normalizeProps));
  provideCollapsibleContext({ getApi: () => api, service });

  // The root's `data-state` follows the open state, so it reads the whole api.
  const merged = $derived(mergeProps(api.getRootProps(), split[1]));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
