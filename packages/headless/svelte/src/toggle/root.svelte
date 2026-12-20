<!--
  @component
  The toggle. Renders the `<button aria-pressed>` and runs the toggle machine.
  Click, Space, and Enter turn it on or off. Children inside it can read the
  state with `useToggle()`. Supports `bind:pressed` next to `onPressedChange`.

  ```svelte
  <ToggleRoot aria-label="Bold" bind:pressed={bold}>
    <BoldIcon />
  </ToggleRoot>
  ```
-->
<script lang="ts">
  import {
    connectToggle,
    createToggleMachine,
    machinePropKeys,
    omitNativeButtonAttrs,
    splitProps,
  } from "@kimak/core";
  import { toggleSpec } from "@kimak/spec";
  import { useDirection } from "../direction.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideToggleContext } from "./context.js";
  import type { ToggleRootProps } from "./types.js";

  type BindableKey = "pressed" | "onPressedChange";
  const SPEC_KEYS = machinePropKeys(toggleSpec);
  // `pressed` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "pressed" && key !== "onPressedChange",
  );

  let {
    children,
    as = "button",
    pressed = $bindable(),
    onPressedChange,
    ...props
  }: ToggleRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createToggleMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
    dir: split[0].dir ?? inheritedDir(),
    pressed,
    onPressedChange: (next: boolean) => {
      // Always written back, so `bind:pressed` also works on a variable that starts undefined.
      pressed = next;
      onPressedChange?.(next);
    },
  }));
  const api = $derived.by(() => connectToggle(tracked(service), normalizeProps));
  provideToggleContext({ getApi: () => api, service });

  const merged = $derived(mergeProps(api.getRootProps(), split[1]));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
