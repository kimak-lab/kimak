<!--
  @component
  The toggle group. Renders the `role="group"` `<div>` and runs the toggle
  group machine. While focus is outside the group it is the group's only tab
  stop and forwards focus to the first pressed item, or to the first enabled
  item. Name it with `aria-label` or `aria-labelledby`. Supports `bind:value`
  next to `onValueChange`; the value is a `string[]` with or without
  `multiple`.

  ```svelte
  <ToggleGroupRoot aria-label="Text alignment" bind:value={alignment}>
    <ToggleGroupItem value="left">Left</ToggleGroupItem>
    <ToggleGroupItem value="center">Center</ToggleGroupItem>
  </ToggleGroupRoot>
  ```
-->
<script lang="ts">
  import {
    connectToggleGroup,
    createToggleGroupMachine,
    machinePropKeys,
    splitProps,
  } from "@kimak/core";
  import { toggleGroupSpec } from "@kimak/spec";
  import { useDirection } from "../direction.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideToggleGroupContext } from "./context.js";
  import type { ToggleGroupRootProps } from "./types.js";

  type BindableKey = "value" | "onValueChange";
  const SPEC_KEYS = machinePropKeys(toggleGroupSpec);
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
  }: ToggleGroupRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createToggleGroupMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
    dir: split[0].dir ?? inheritedDir(),
    value,
    onValueChange: (next: string[]) => {
      // Always written back, so `bind:value` also works on a variable that starts undefined.
      value = next;
      onValueChange?.(next);
    },
  }));
  // The root re-derives on every change (its tab stop follows the focused item); the items do
  // not read this, they subscribe to their own slice.
  const api = $derived.by(() => connectToggleGroup(tracked(service), normalizeProps));
  provideToggleGroupContext({ getApi: () => api, service });

  const merged = $derived(mergeProps(api.getRootProps(), split[1]));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
