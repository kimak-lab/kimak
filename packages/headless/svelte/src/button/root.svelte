<!--
  @component
  The button. Renders a `<button>` (or an `<a>` with `as="a"`) that fires
  `onPress` on activation, stays in the tab order while `loading`, and
  provides the button context to `ButtonIndicator`.

  ```svelte
  <ButtonRoot onPress={save} {loading}>
    Save
    <ButtonIndicator />
  </ButtonRoot>
  ```
-->
<script lang="ts">
  import {
    connectButton,
    createButtonMachine,
    machinePropKeys,
    omitNativeButtonAttrs,
    splitProps,
  } from "@kimak/core";
  import { buttonSpec } from "@kimak/spec";
  import { useDirection } from "../direction.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideButtonContext } from "./context.js";
  import type { ButtonRootProps } from "./types.js";

  const MACHINE_KEYS = machinePropKeys(buttonSpec);

  let { children, as = "button", ...props }: ButtonRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createButtonMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
    dir: split[0].dir ?? inheritedDir(),
  }));
  const api = $derived.by(() => connectButton(tracked(service), normalizeProps));
  provideButtonContext({ getApi: () => api });

  const merged = $derived(mergeProps(api.getRootProps(), split[1]));
  const host = $derived(as === "a" ? omitNativeButtonAttrs(merged) : merged);
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
